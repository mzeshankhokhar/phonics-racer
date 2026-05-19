import { Dimensions } from 'react-native';

const { width: W, height: H } = Dimensions.get('window');

// ─── Screen Dimensions ───────────────────────────────────────────────────────
export const SCREEN_WIDTH = W;
export const SCREEN_HEIGHT = H;

// ─── Game Physics ─────────────────────────────────────────────────────────────
export const CAR_WIDTH = 64;
export const CAR_HEIGHT = 96;
export const CAR_Y = H - 190;                // car center Y (fixed)
export const LETTER_SIZE = 64;
export const COLLISION_X = 45;              // pixels horizontal tolerance
export const COLLISION_Y = 50;              // pixels vertical tolerance
export const ROAD_LANES = 4;
export const LANE_WIDTH = W / ROAD_LANES;

// ─── Difficulty Presets ───────────────────────────────────────────────────────
// Tuned for playgroup children (ages 3-5) — letters fall slowly so kids have
// time to recognise, hear the sound, then steer the car.
export const DIFFICULTY = {
  easy:   { speed: 8000, spawnInterval: 3500, distractorRatio: 0.2 },
  medium: { speed: 6000, spawnInterval: 2800, distractorRatio: 0.35 },
  hard:   { speed: 4500, spawnInterval: 2200, distractorRatio: 0.5 },
};

// ─── Mastery Thresholds ───────────────────────────────────────────────────────
export const MASTERY_THRESHOLDS = {
  minEncounters: 8,           // minimum hits before mastery counted
  accuracyMastered: 88,       // % accuracy required
  speedMasteredMs: 1800,      // avg reaction time to qualify
  sessionsRequired: 3,        // sessions above threshold
};

// ─── Scoring ──────────────────────────────────────────────────────────────────
export const SCORE = {
  correctHit: 10,
  speedBonus: 5,              // extra if reaction < 1s
  streak3: 15,                // bonus for 3-in-a-row
  streak5: 30,
  wrongHit: -5,
};

// ─── Colors ───────────────────────────────────────────────────────────────────
export const COLORS = {
  // Brand
  primary:        '#6B3FA0',
  primaryLight:   '#9B6FCF',
  primaryDark:    '#4A2070',

  secondary:      '#FF8C00',
  secondaryLight: '#FFB347',

  // Status
  success:        '#2ECC71',
  warning:        '#F1C40F',
  danger:         '#E74C3C',
  info:           '#3498DB',

  // UI
  background:     '#F8F5FF',
  surface:        '#FFFFFF',
  border:         '#E0D6F0',
  textPrimary:    '#1A0A2E',
  textSecondary:  '#6B5A8A',
  textMuted:      '#9E90B0',

  // Game
  road:           '#2C3E50',
  roadLine:       '#FFFFFF',
  roadShoulder:   '#3D5166',
  sky:            '#87CEEB',
  grass:          '#4CAF50',
  starGold:       '#FFD700',
  starEmpty:      '#D0C8E0',

  // Letter Bubbles (rotate through these)
  letterColors: [
    '#FF6B6B', '#FF8E53', '#FFC93C', '#6BCB77',
    '#4D96FF', '#845EC2', '#FF6FC8', '#00C9A7',
  ],

  // Lives
  heartFull:  '#E74C3C',
  heartEmpty: '#D0C8E0',
};

// ─── Typography ───────────────────────────────────────────────────────────────
export const FONTS = {
  letterSize:     36,
  letterSizeLarge: 44,
  hudTitle:       18,
  hudScore:       24,
  heading:        28,
  subheading:     20,
  body:           16,
  caption:        13,
};

// ─── Animation ────────────────────────────────────────────────────────────────
export const ANIM = {
  roadScrollDuration: 800,    // one road segment scroll in ms
  collectPop:         200,
  wrongShake:         300,
  transitionPage:     250,
};

// ─── Storage Keys ─────────────────────────────────────────────────────────────
export const STORAGE_KEYS = {
  settings:    '@phonics_racer/settings',
  progress:    '@phonics_racer/progress',   // Record<langCode, CurriculumProgress>
  sessions:    '@phonics_racer/sessions',
};
