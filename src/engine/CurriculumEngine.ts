import { LanguagePack, CurriculumProgress, LetterAssessment } from '../types';
import { calcMasteryLevel } from './AssessmentEngine';

// ─── World unlock logic ───────────────────────────────────────────────────────

export function isWorldUnlocked(
  pack: LanguagePack,
  worldId: string,
  progress: CurriculumProgress,
): boolean {
  const worldIndex = pack.worlds.findIndex((w) => w.id === worldId);
  if (worldIndex === 0) return true; // first world always unlocked
  const prevWorld = pack.worlds[worldIndex - 1];
  if (!prevWorld) return false;
  // Prev world must be completed (stars > 0)
  return (progress.worldStars[prevWorld.id] ?? 0) > 0;
}

// ─── What to practice next ────────────────────────────────────────────────────

export function getNextPracticeLetters(
  pack: LanguagePack,
  progress: CurriculumProgress,
  worldId: string,
): string[] {
  const world = pack.worlds.find((w) => w.id === worldId);
  if (!world) return pack.worlds[0]?.letters ?? [];

  const assessments = progress.letterAssessments;

  // Sort: not mastered first, then by encounter count ascending
  return [...world.letters].sort((a, b) => {
    const aLevel = assessments[a]?.masteryLevel ?? 0;
    const bLevel = assessments[b]?.masteryLevel ?? 0;
    if (aLevel !== bLevel) return aLevel - bLevel;
    const aEnc = assessments[a]?.encounters ?? 0;
    const bEnc = assessments[b]?.encounters ?? 0;
    return aEnc - bEnc;
  });
}

// ─── Curriculum coverage summary ─────────────────────────────────────────────

export interface CurriculumSummary {
  totalLetters: number;
  introduced: number;      // encountered at least once
  developing: number;      // mastery 2-3
  mastered: number;        // mastery 4+
  coveragePct: number;
}

export function getCurriculumSummary(
  pack: LanguagePack,
  progress: CurriculumProgress,
): CurriculumSummary {
  const total = pack.letters.length;
  let introduced = 0, developing = 0, mastered = 0;

  for (const letter of pack.letters) {
    const a = progress.letterAssessments[letter.id];
    if (!a || a.encounters === 0) continue;
    introduced++;
    const level = calcMasteryLevel(a);
    if (level >= 4) mastered++;
    else if (level >= 2) developing++;
  }

  return {
    totalLetters: total,
    introduced,
    developing,
    mastered,
    coveragePct: total > 0 ? Math.round((mastered / total) * 100) : 0,
  };
}

// ─── Stage completion check ───────────────────────────────────────────────────

export function isStageComplete(
  pack: LanguagePack,
  stage: number,
  progress: CurriculumProgress,
): boolean {
  const stageLetters = pack.letters.filter((l) => l.stage === stage);
  return stageLetters.every(
    (l) => (progress.letterAssessments[l.id]?.masteryLevel ?? 0) >= 4,
  );
}

// ─── Build distractor pool ────────────────────────────────────────────────────

export function buildDistractors(
  pack: LanguagePack,
  targetIds: Set<string>,
  count: number,
): string[] {
  // Prefer letters that are in the same world (similar looking)
  const pool = pack.letters
    .filter((l) => !targetIds.has(l.id))
    .map((l) => l.id);

  const result: string[] = [];
  for (let i = 0; i < count; i++) {
    if (pool.length === 0) break;
    const idx = Math.floor(Math.random() * pool.length);
    result.push(pool[idx]);
  }
  return result;
}
