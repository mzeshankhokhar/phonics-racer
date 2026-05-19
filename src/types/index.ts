// ─── Numbers ─────────────────────────────────────────────────────────────────

export interface NumberData {
  value: number;        // 1, 2, 3 …
  char: string;         // native numeral: "١", "۱", "1"
  name: string;         // spoken name: "One", "ایک", "एक"
  ttsText?: string;     // override sent to TTS engine (falls back to name)
  countingObject: string; // emoji used to show the count visually
  color: string;
}

export interface NumberPack {
  langCode: LanguageCode;
  numbersName: string;  // "Numbers", "گنتی", "गिनती", "أرقام"
  numbers: NumberData[];
}

// ─── Script & Direction ──────────────────────────────────────────────────────

export type Script = 'latin' | 'devanagari' | 'arabic' | 'nastaliq' | 'bengali' | 'cyrillic' | 'chinese';
export type Direction = 'ltr' | 'rtl';
export type LanguageCode = 'en' | 'ur' | 'hi' | 'ar' | 'bn' | 'zh' | 'tr' | 'fa' | 'id' | 'tl';

// ─── Language Pack ────────────────────────────────────────────────────────────

export interface LetterData {
  id: string;
  char: string;               // The actual character (A, अ, ا)
  uppercase?: string;
  lowercase?: string;
  phonetic: string;           // IPA or readable phonetic
  letterName: string;         // Formal name ("Alif", "Ay")
  exampleWord: string;        // "Apple"
  exampleWordNative?: string; // In the native script
  exampleImage: string;       // emoji fallback
  color: string;              // letter bubble color
  stage: number;              // curriculum stage 1–8
  forms?: {                   // for Arabic/Urdu connected script
    isolated: string;
    initial: string;
    medial: string;
    final: string;
  };
}

export interface WorldConfig {
  id: string;
  name: string;
  emoji: string;
  letters: string[];          // letter IDs in this world
  backgroundColor: string;
  roadColor: string;
  theme: string;
}

export interface LanguagePack {
  code: LanguageCode;
  name: string;               // English name
  nativeName: string;         // Native script name
  flag: string;               // emoji flag
  direction: Direction;
  script: Script;
  primerName: string;         // Native name for the alphabet/primer (قاعدہ, Alphabet, वर्णमाला)
  letters: LetterData[];
  worlds: WorldConfig[];
  encouragements: string[];   // "Well done!", "شاباش!", etc.
  targetPhrases: string[];    // "Catch the A!", "الف پکڑو!"
}

// ─── Assessment & Mastery ─────────────────────────────────────────────────────

export type MasteryLevel = 0 | 1 | 2 | 3 | 4 | 5;

export interface LetterAssessment {
  letterId: string;
  encounters: number;
  correct: number;
  incorrect: number;
  totalReactionTime: number;  // sum of ms for each correct hit
  hesitations: number;
  masteryLevel: MasteryLevel;
  sessionAccuracies: number[]; // per-session accuracy %
  lastSeen: string;           // ISO date
  mastered: boolean;
}

export interface SessionData {
  id: string;
  date: string;
  languageCode: LanguageCode;
  worldId: string;
  duration: number;           // seconds
  lettersCollected: number;
  accuracy: number;           // 0-100
  score: number;
  starsEarned: number;
}

export interface CurriculumProgress {
  languageCode: LanguageCode;
  letterAssessments: Record<string, LetterAssessment>;
  completedWorlds: string[];
  worldStars: Record<string, number>;   // worldId → 0-3 stars
  sessions: SessionData[];
  totalPlayTime: number;                // seconds
  streak: number;                       // consecutive days
  lastPlayDate: string;
}

// ─── Game State ───────────────────────────────────────────────────────────────

export interface FallingLetterItem {
  id: string;
  letterId: string;
  char: string;
  x: number;
  isTarget: boolean;
  collected: boolean;
  missed: boolean;
  spawnTime: number;
  currentY: React.MutableRefObject<number>;
}

export interface GameConfig {
  worldId: string;
  languageCode: LanguageCode;
  targetLetters: string[];    // letter IDs to practice this level
  speed: number;              // fall duration in ms (lower = faster)
  livesMax: number;
  spawnIntervalMs: number;
  distractorRatio: number;    // 0.0 – 1.0 fraction of letters that are distractors
}

export interface GameResult {
  score: number;
  accuracy: number;
  starsEarned: number;
  lettersCollected: LetterAssessmentEvent[];
  duration: number;
}

export interface LetterAssessmentEvent {
  letterId: string;
  correct: boolean;
  reactionTimeMs: number;
}

// ─── Settings ─────────────────────────────────────────────────────────────────

export interface ChildProfile {
  id: string;
  name: string;
  age: number;
  avatar: string;             // emoji
}

export interface AppSettings {
  primaryLanguage: LanguageCode;
  secondaryLanguage?: LanguageCode;
  bilingualMode: boolean;
  soundEnabled: boolean;
  hapticEnabled: boolean;
  childProfiles: ChildProfile[];
  activeProfileId: string;
}
