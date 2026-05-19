import { File, Directory, Paths } from 'expo-file-system';
import { LanguagePack, LanguageCode } from '../types';
import { registerLocalTTS } from './audio';
import { getNumberPack } from '../data/numbers';

// ─── Google TTS language codes ────────────────────────────────────────────────

export const GOOGLE_LANG: Partial<Record<LanguageCode, string>> = {
  ur: 'ur', ar: 'ar', hi: 'hi', fa: 'fa', bn: 'bn',
  zh: 'zh-CN', tr: 'tr', id: 'id', tl: 'tl', en: 'en',
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function textHash(text: string): string {
  let h = 5381;
  for (let i = 0; i < text.length; i++) {
    h = (((h << 5) + h) + text.charCodeAt(i)) >>> 0;
  }
  return h.toString(36);
}

function cleanText(text: string): string {
  return text.replace(/\p{Extended_Pictographic}/gu, '').replace(/\s+/g, ' ').trim();
}

function getFile(langCode: string, cleanedText: string): File {
  return new File(Paths.document.uri + 'tts_voices/' + langCode + '/' + textHash(cleanedText) + '.mp3');
}

/** Safe existence check — returns false instead of throwing for missing files. */
function fileExists(file: File): boolean {
  try {
    return file.exists;
  } catch {
    return false;
  }
}

// ─── Download item list ───────────────────────────────────────────────────────

export interface DownloadItem {
  text: string;
  clean: string;
  file: File;
}

export function buildDownloadList(langCode: LanguageCode, pack: LanguagePack): DownloadItem[] {
  const items: DownloadItem[] = [];
  const seen = new Set<string>();

  const add = (text: string) => {
    const clean = cleanText(text);
    if (!clean) return;
    const file = getFile(langCode, clean); // key on cleaned text — matches audio.ts lookup
    if (seen.has(file.uri)) return;
    seen.add(file.uri);
    items.push({ text, clean, file });
  };

  const tpl = pack.targetPhrases[0] ?? 'Catch {letter}!';
  const isRTL = pack.direction === 'rtl';

  for (const letter of pack.letters) {
    // These MUST match exactly what speakLetter() and speakTargetIntro() pass to tts()
    add(`${letter.letterName}. ${letter.exampleWord}`);                        // speakLetter

    // RTL: use exampleWord ("تربوز") in catch phrase so TTS says "تربوز پکڑو!"
    // LTR: use char ("A") so TTS says "Catch A!"
    const catchKey = isRTL ? letter.exampleWord : letter.char;
    const catchPhrase = tpl.replace('{letter}', catchKey);
    add(`${catchPhrase}. ${letter.letterName}. ${letter.exampleWord}`);        // speakTargetIntro
  }

  // Encouragements — match speakEncouragement()
  for (const enc of pack.encouragements) add(enc);

  // Number names — use ttsText override when set (e.g. Urdu uses ASCII numerals
  // so Google's numeral→speech produces correct, natural Urdu instead of garbled script TTS)
  const numPack = getNumberPack(langCode);
  for (const num of numPack.numbers) add(num.ttsText ?? num.name);

  return items;
}

// ─── Status queries (synchronous) ─────────────────────────────────────────────

export function getDownloadedCount(langCode: LanguageCode, pack: LanguagePack): number {
  return buildDownloadList(langCode, pack).filter((i) => fileExists(i.file)).length;
}

export function isLanguageFullyDownloaded(langCode: LanguageCode, pack: LanguagePack): boolean {
  const items = buildDownloadList(langCode, pack);
  const ready = items.filter((i) => fileExists(i.file)).length;
  return items.length > 0 && ready >= Math.floor(items.length * 0.95);
}

/** Register all downloaded files into audio so they play offline. Call on app start. */
export function registerDownloadedFiles(langCode: LanguageCode, pack: LanguagePack): void {
  const googleLang = GOOGLE_LANG[langCode];
  if (!googleLang) return;

  // Register all properly-keyed files (current format)
  for (const item of buildDownloadList(langCode, pack)) {
    if (fileExists(item.file)) {
      registerLocalTTS(`${googleLang}:${item.clean}`, item.file.uri);
    }
  }

  // Backward-compat: when a number's ttsText changed (e.g. Urdu switched from
  // script "آٹھ" to numeral "8"), the old file is keyed by name. Register it
  // under the new key so old downloads still play until the user re-downloads.
  const numPack = getNumberPack(langCode);
  for (const num of numPack.numbers) {
    if (!num.ttsText) continue;
    const newClean = cleanText(num.ttsText);
    const oldClean = cleanText(num.name);
    if (newClean === oldClean) continue;
    if (fileExists(getFile(langCode, newClean))) continue; // new file already registered
    const oldFile = getFile(langCode, oldClean);
    if (fileExists(oldFile)) {
      registerLocalTTS(`${googleLang}:${newClean}`, oldFile.uri);
    }
  }
}

export function deleteLanguagePack(langCode: string): void {
  try {
    const dir = new Directory(Paths.document.uri + 'tts_voices/' + langCode + '/');
    if (dir.exists) dir.delete();
  } catch {}
}

// ─── Downloader ───────────────────────────────────────────────────────────────

export interface DownloadSignal {
  cancelled: boolean;
}

// Mimics a mobile browser so Google TTS doesn't block the request
const MOBILE_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) ' +
  'AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';

export async function downloadLanguagePack(
  langCode: LanguageCode,
  pack: LanguagePack,
  onProgress: (done: number, total: number) => void,
  signal?: DownloadSignal,
): Promise<'done' | 'cancelled' | 'error'> {
  const googleLang = GOOGLE_LANG[langCode];
  if (!googleLang) return 'error';

  // Ensure directory exists
  try {
    const dir = new Directory(Paths.document.uri + 'tts_voices/' + langCode + '/');
    if (!dir.exists) dir.create();
  } catch {}

  const items = buildDownloadList(langCode, pack);
  let done = 0;

  for (const item of items) {
    if (signal?.cancelled) return 'cancelled';

    if (!fileExists(item.file)) {
      try {
        const url =
          'https://translate.google.com/translate_tts' +
          `?ie=UTF-8&q=${encodeURIComponent(item.clean)}&tl=${googleLang}&client=tw-ob`;

        await File.downloadFileAsync(url, item.file, {
          headers: { 'User-Agent': MOBILE_UA },
          idempotent: true,
        });

        // Validate: a real MP3 must be at least 1 KB — HTML error pages are much larger
        // or the response might be a tiny error blob. Discard obvious bad downloads.
        try {
          const info = item.file.info();
          const size = (info as any)?.size ?? 0;
          if (size < 512) {
            item.file.delete();
          }
        } catch {}
      } catch {
        // Skip — network error or rate limit, will retry next download session
      }
    }

    // Register valid files immediately so they're available during gameplay
    if (fileExists(item.file)) {
      registerLocalTTS(`${googleLang}:${item.clean}`, item.file.uri);
    }

    done++;
    onProgress(done, items.length);
  }

  return signal?.cancelled ? 'cancelled' : 'done';
}
