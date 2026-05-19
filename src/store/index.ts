import { create } from 'zustand';
import {
  AppSettings,
  LanguageCode,
  CurriculumProgress,
  ChildProfile,
} from '../types';
import {
  applySessionEvents,
  createEmptyProgress,
} from '../engine/AssessmentEngine';
import { LetterAssessmentEvent } from '../types';
import { STORAGE_KEYS } from '../constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SessionData } from '../types';

// ─── Settings Store ────────────────────────────────────────────────────────────

interface SettingsState extends AppSettings {
  hydrated: boolean;
  setLanguage: (code: LanguageCode) => void;
  setSecondaryLanguage: (code: LanguageCode | undefined) => void;
  setBilingualMode: (v: boolean) => void;
  setSoundEnabled: (v: boolean) => void;
  setHapticEnabled: (v: boolean) => void;
  addProfile: (p: ChildProfile) => void;
  setActiveProfile: (id: string) => void;
  hydrate: () => Promise<void>;
  persist: () => Promise<void>;
}

const DEFAULT_SETTINGS: AppSettings = {
  primaryLanguage: 'en',
  secondaryLanguage: undefined,
  bilingualMode: false,
  soundEnabled: true,
  hapticEnabled: true,
  childProfiles: [
    { id: 'default', name: 'Player 1', age: 5, avatar: '👦' },
  ],
  activeProfileId: 'default',
};

export const useSettingsStore = create<SettingsState>((set, get) => ({
  ...DEFAULT_SETTINGS,
  hydrated: false,

  setLanguage: (code) => {
    set({ primaryLanguage: code });
    get().persist();
  },
  setSecondaryLanguage: (code) => {
    set({ secondaryLanguage: code });
    get().persist();
  },
  setBilingualMode: (v) => {
    set({ bilingualMode: v });
    get().persist();
  },
  setSoundEnabled: (v) => {
    set({ soundEnabled: v });
    get().persist();
  },
  setHapticEnabled: (v) => {
    set({ hapticEnabled: v });
    get().persist();
  },
  addProfile: (p) => {
    set((s) => ({ childProfiles: [...s.childProfiles, p] }));
    get().persist();
  },
  setActiveProfile: (id) => {
    set({ activeProfileId: id });
    get().persist();
  },
  hydrate: async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEYS.settings);
      if (raw) {
        const saved = JSON.parse(raw) as Partial<AppSettings>;
        set({ ...DEFAULT_SETTINGS, ...saved, hydrated: true });
      } else {
        set({ hydrated: true });
      }
    } catch {
      set({ hydrated: true });
    }
  },
  persist: async () => {
    const s = get();
    const toSave: AppSettings = {
      primaryLanguage: s.primaryLanguage,
      secondaryLanguage: s.secondaryLanguage,
      bilingualMode: s.bilingualMode,
      soundEnabled: s.soundEnabled,
      hapticEnabled: s.hapticEnabled,
      childProfiles: s.childProfiles,
      activeProfileId: s.activeProfileId,
    };
    await AsyncStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(toSave));
  },
}));

// ─── Curriculum / Progress Store ───────────────────────────────────────────────

interface CurriculumState {
  allProgress: Record<string, CurriculumProgress>; // key: `${langCode}_${profileId}`
  hydrated: boolean;
  getProgress: (langCode: LanguageCode, profileId: string) => CurriculumProgress;
  recordSession: (
    langCode: LanguageCode,
    profileId: string,
    events: LetterAssessmentEvent[],
    meta: Omit<SessionData, 'id' | 'date'>,
  ) => void;
  markWorldComplete: (langCode: LanguageCode, profileId: string, worldId: string, stars: number) => void;
  hydrate: () => Promise<void>;
  persist: () => Promise<void>;
}

export const useCurriculumStore = create<CurriculumState>((set, get) => ({
  allProgress: {},
  hydrated: false,

  getProgress: (langCode, profileId) => {
    const key = `${langCode}_${profileId}`;
    return get().allProgress[key] ?? createEmptyProgress(langCode);
  },

  recordSession: (langCode, profileId, events, meta) => {
    const key = `${langCode}_${profileId}`;
    const current = get().getProgress(langCode, profileId);
    const updated = applySessionEvents(current, events, meta);
    set((s) => ({ allProgress: { ...s.allProgress, [key]: updated } }));
    get().persist();
  },

  markWorldComplete: (langCode, profileId, worldId, stars) => {
    const key = `${langCode}_${profileId}`;
    const current = get().getProgress(langCode, profileId);
    const prevStars = current.worldStars[worldId] ?? 0;
    const newStars = Math.max(prevStars, stars);
    const completedWorlds = current.completedWorlds.includes(worldId)
      ? current.completedWorlds
      : [...current.completedWorlds, worldId];
    const updated: CurriculumProgress = {
      ...current,
      worldStars: { ...current.worldStars, [worldId]: newStars },
      completedWorlds,
    };
    set((s) => ({ allProgress: { ...s.allProgress, [key]: updated } }));
    get().persist();
  },

  hydrate: async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEYS.progress);
      if (raw) {
        const saved = JSON.parse(raw) as Record<string, CurriculumProgress>;
        set({ allProgress: saved, hydrated: true });
      } else {
        set({ hydrated: true });
      }
    } catch {
      set({ hydrated: true });
    }
  },

  persist: async () => {
    await AsyncStorage.setItem(
      STORAGE_KEYS.progress,
      JSON.stringify(get().allProgress),
    );
  },
}));
