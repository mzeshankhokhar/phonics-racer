import * as Speech from 'expo-speech';
import * as Haptics from 'expo-haptics';
import { Audio } from 'expo-av';
import { LanguageCode } from '../types';

// ─── Locale map for native TTS ────────────────────────────────────────────────

const LOCALE_MAP: Record<LanguageCode, string> = {
  en: 'en-US',
  ur: 'ur-PK',
  hi: 'hi-IN',
  ar: 'ar-SA',
  bn: 'bn-BD',
  zh: 'zh-CN',
  tr: 'tr-TR',
  fa: 'fa-IR',
  id: 'id-ID',
  tl: 'fil-PH',
};

// ─── Local downloaded TTS registry ───────────────────────────────────────────

const localTTSRegistry = new Map<string, string>();

export function registerLocalTTS(key: string, uri: string): void {
  localTTSRegistry.set(key, uri);
}

// ─── Feature flags ────────────────────────────────────────────────────────────

let speechEnabled = true;
let hapticEnabled = true;
let soundEnabled  = true;

export function setSpeechEnabled(v: boolean)         { speechEnabled = v; }
export function setHapticFeedbackEnabled(v: boolean) { hapticEnabled = v; }
export function setSoundEffectsEnabled(v: boolean)   { soundEnabled  = v; }

// ─── Sound effect preload cache ───────────────────────────────────────────────

const soundCache: Record<string, Audio.Sound> = {};

const SFX = {
  correct:        require('../../assets/sounds/correct.wav'),
  wrong:          require('../../assets/sounds/wrong.wav'),
  level_up:       require('../../assets/sounds/level_up.wav'),
  world_complete: require('../../assets/sounds/world_complete.wav'),
  countdown:      require('../../assets/sounds/countdown.wav'),
  star_collect:   require('../../assets/sounds/star_collect.wav'),
} as const;

type SfxKey = keyof typeof SFX;

export async function preloadSounds(): Promise<void> {
  await Audio.setAudioModeAsync({
    playsInSilentModeIOS: true,
    staysActiveInBackground: false,
  });
  await Promise.all(
    (Object.keys(SFX) as SfxKey[]).map(async (key) => {
      try {
        const { sound } = await Audio.Sound.createAsync(SFX[key], { shouldPlay: false });
        soundCache[key] = sound;
      } catch {}
    }),
  );
  ensureVoicesLoaded();
}

export async function unloadSounds(): Promise<void> {
  await Promise.all(Object.values(soundCache).map((s) => s.unloadAsync().catch(() => {})));
}

async function playSfx(key: SfxKey, volume = 1.0): Promise<void> {
  if (!soundEnabled) return;
  try {
    const cached = soundCache[key];
    if (cached) {
      await cached.setPositionAsync(0);
      await cached.setVolumeAsync(volume);
      await cached.playAsync();
    } else {
      const { sound } = await Audio.Sound.createAsync(SFX[key], { shouldPlay: true, volume });
      sound.setOnPlaybackStatusUpdate((s: any) => {
        if (s.isLoaded && s.didJustFinish) sound.unloadAsync();
      });
    }
  } catch {}
}

export const playCorrect       = () => playSfx('correct',        1.0);
export const playWrong         = () => playSfx('wrong',          0.9);
export const playLevelUp       = () => playSfx('level_up',       1.0);
export const playWorldComplete = () => playSfx('world_complete', 1.0);
export const playCountdown     = () => playSfx('countdown',      0.8);
export const playStarCollect   = () => playSfx('star_collect',   0.85);

// ─── Native voice cache ───────────────────────────────────────────────────────

const voiceIdMap: Partial<Record<LanguageCode, string>> = {};
let voicesLoaded = false;

function ensureVoicesLoaded(): void {
  if (voicesLoaded) return;
  voicesLoaded = true;
  Speech.getAvailableVoicesAsync()
    .then((voices) => {
      for (const [code, locale] of Object.entries(LOCALE_MAP) as [LanguageCode, string][]) {
        const target = locale.toLowerCase();
        const prefix = target.split('-')[0];
        const match =
          voices.find((v) => v.language.toLowerCase() === target) ??
          voices.find((v) => v.language.toLowerCase().startsWith(prefix));
        if (match) voiceIdMap[code] = match.identifier;
      }
    })
    .catch(() => {});
}

// ─── Serial audio queue ───────────────────────────────────────────────────────
// All TTS calls are chained so they play one-after-another without overlap.
// stopSpeech() increments the cancel token to discard pending items instantly.

let _queueTail: Promise<void> = Promise.resolve();
let _cancelId = 0;
let _activeSound: Audio.Sound | null = null;
const _localSoundCache = new Map<string, Audio.Sound>();

function _enqueue(task: (stale: () => boolean) => Promise<void>): void {
  const id = _cancelId;
  _queueTail = _queueTail
    .then(() => {
      if (id !== _cancelId) return;
      return task(() => id !== _cancelId);
    })
    .catch(() => {});
}

function _playLocalFile(uri: string, stale: () => boolean): Promise<void> {
  return new Promise(async (resolve) => {
    if (stale()) { resolve(); return; }

    if (_activeSound) {
      await _activeSound.stopAsync().catch(() => {});
      _activeSound = null;
    }

    if (stale()) { resolve(); return; }

    try {
      let sound = _localSoundCache.get(uri);
      if (!sound) {
        const { sound: s } = await Audio.Sound.createAsync({ uri }, { shouldPlay: false });
        _localSoundCache.set(uri, s);
        sound = s;
      } else {
        sound.setOnPlaybackStatusUpdate(null); // clear any orphaned handler
        await sound.setPositionAsync(0);
      }

      if (stale()) { resolve(); return; }

      _activeSound = sound;
      sound.setOnPlaybackStatusUpdate((status: any) => {
        if (status.isLoaded && status.didJustFinish) {
          if (_activeSound === sound) _activeSound = null;
          resolve();
        }
      });
      await sound.playAsync();
    } catch {
      resolve();
    }
  });
}

function _speakNative(
  text: string,
  locale: string,
  voice: string | undefined,
  pitch: number,
  rate: number,
  stale: () => boolean,
): Promise<void> {
  return new Promise((resolve) => {
    if (stale()) { resolve(); return; }
    Speech.speak(text, {
      language: locale,
      voice,
      pitch,
      rate,
      onDone:    resolve,
      onError:   () => resolve(),
      onStopped: () => resolve(),
    });
  });
}

// ─── Core TTS dispatcher ──────────────────────────────────────────────────────

const GOOGLE_LANG: Partial<Record<LanguageCode, string>> = {
  ur: 'ur', ar: 'ar', hi: 'hi', fa: 'fa', bn: 'bn',
  zh: 'zh-CN', tr: 'tr', id: 'id', tl: 'tl', en: 'en',
};

const REQUIRES_LOCAL_VOICE = new Set<LanguageCode>(['ur', 'ar', 'fa', 'bn', 'tl']);

function cleanText(text: string): string {
  return text.replace(/\p{Extended_Pictographic}/gu, '').replace(/\s+/g, ' ').trim();
}

function tts(text: string, langCode: LanguageCode, pitch: number, rate: number): void {
  const clean = cleanText(text);
  const googleLang = GOOGLE_LANG[langCode];

  if (googleLang) {
    const localUri = localTTSRegistry.get(`${googleLang}:${clean}`);
    if (localUri) {
      _enqueue((stale) => _playLocalFile(localUri, stale));
      return;
    }
  }

  if (REQUIRES_LOCAL_VOICE.has(langCode)) return;

  const locale = LOCALE_MAP[langCode] ?? 'en-US';
  const voice  = voiceIdMap[langCode];
  _enqueue((stale) => _speakNative(clean || text, locale, voice, pitch, rate, stale));
}

// ─── Public TTS API ───────────────────────────────────────────────────────────

export function speakLetter(
  letterName: string,
  exampleWord: string,
  langCode: LanguageCode,
): void {
  if (!speechEnabled) return;
  try { tts(`${letterName}. ${exampleWord}`, langCode, 1.15, 0.85); } catch {}
}

export function speakTargetIntro(
  catchPhrase: string,
  letterName: string,
  exampleWord: string,
  langCode: LanguageCode,
): void {
  if (!speechEnabled) return;
  try { tts(`${catchPhrase}. ${letterName}. ${exampleWord}`, langCode, 1.1, 0.8); } catch {}
}

export function speakEncouragement(text: string, langCode: LanguageCode): void {
  if (!speechEnabled) return;
  try { tts(text, langCode, 1.2, 0.9); } catch {}
}

export function speakText(text: string, langCode: LanguageCode): void {
  if (!speechEnabled) return;
  try { tts(text, langCode, 1.1, 0.85); } catch {}
}

/** Stop all audio immediately and discard anything queued. */
export function stopSpeech(): void {
  _cancelId++;
  _queueTail = Promise.resolve();
  try { Speech.stop(); } catch {}
  if (_activeSound) {
    _activeSound.stopAsync().catch(() => {});
    _activeSound = null;
  }
}

// ─── Haptics ──────────────────────────────────────────────────────────────────

export function hapticSuccess(): void {
  if (!hapticEnabled) return;
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
}

export function hapticError(): void {
  if (!hapticEnabled) return;
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
}

export function hapticLight(): void {
  if (!hapticEnabled) return;
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}
