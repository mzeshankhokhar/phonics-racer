import {
  LetterAssessment,
  MasteryLevel,
  LetterAssessmentEvent,
  CurriculumProgress,
  SessionData,
  LanguageCode,
} from '../types';

export type { LetterAssessmentEvent };
import { MASTERY_THRESHOLDS } from '../constants';

// ─── Mastery Calculation ──────────────────────────────────────────────────────

export function calcMasteryLevel(a: LetterAssessment): MasteryLevel {
  const accuracy = a.encounters > 0 ? (a.correct / a.encounters) * 100 : 0;
  const avgReaction =
    a.correct > 0 ? a.totalReactionTime / a.correct : Infinity;

  if (a.encounters === 0) return 0;
  if (a.encounters < 3) return 1;
  if (accuracy < 50) return 1;
  if (accuracy < 65) return 2;

  const sessions = a.sessionAccuracies.length;
  const recentSessions = a.sessionAccuracies.slice(-3);
  const recentAvg =
    recentSessions.length > 0
      ? recentSessions.reduce((s, v) => s + v, 0) / recentSessions.length
      : 0;

  if (accuracy >= MASTERY_THRESHOLDS.accuracyMastered &&
      avgReaction <= MASTERY_THRESHOLDS.speedMasteredMs &&
      sessions >= MASTERY_THRESHOLDS.sessionsRequired &&
      recentAvg >= MASTERY_THRESHOLDS.accuracyMastered &&
      a.encounters >= MASTERY_THRESHOLDS.minEncounters) {
    return 5;
  }

  if (accuracy >= MASTERY_THRESHOLDS.accuracyMastered &&
      a.encounters >= MASTERY_THRESHOLDS.minEncounters) {
    return 4;
  }

  if (accuracy >= 70) return 3;

  return 2;
}

// ─── Record a game session ────────────────────────────────────────────────────

export function applySessionEvents(
  progress: CurriculumProgress,
  events: LetterAssessmentEvent[],
  sessionMeta: Omit<SessionData, 'id' | 'date'>,
): CurriculumProgress {
  const now = new Date().toISOString();
  const assessments = { ...progress.letterAssessments };

  // Group events by letterId
  const byLetter: Record<string, LetterAssessmentEvent[]> = {};
  for (const ev of events) {
    if (!byLetter[ev.letterId]) byLetter[ev.letterId] = [];
    byLetter[ev.letterId].push(ev);
  }

  for (const [id, evs] of Object.entries(byLetter)) {
    const existing: LetterAssessment = assessments[id] ?? {
      letterId: id,
      encounters: 0,
      correct: 0,
      incorrect: 0,
      totalReactionTime: 0,
      hesitations: 0,
      masteryLevel: 0,
      sessionAccuracies: [],
      lastSeen: now,
      mastered: false,
    };

    const correct = evs.filter((e) => e.correct).length;
    const incorrect = evs.filter((e) => !e.correct).length;
    const totalRT = evs
      .filter((e) => e.correct)
      .reduce((s, e) => s + e.reactionTimeMs, 0);
    const sessionAcc =
      evs.length > 0 ? Math.round((correct / evs.length) * 100) : 0;

    const updated: LetterAssessment = {
      ...existing,
      encounters: existing.encounters + evs.length,
      correct: existing.correct + correct,
      incorrect: existing.incorrect + incorrect,
      totalReactionTime: existing.totalReactionTime + totalRT,
      sessionAccuracies: [...existing.sessionAccuracies.slice(-9), sessionAcc],
      lastSeen: now,
    };

    updated.masteryLevel = calcMasteryLevel(updated);
    updated.mastered = updated.masteryLevel >= 4;
    assessments[id] = updated;
  }

  const totalEvents = events.length;
  const totalCorrect = events.filter((e) => e.correct).length;
  const sessionAccuracy =
    totalEvents > 0 ? Math.round((totalCorrect / totalEvents) * 100) : 0;
  const stars = sessionAccuracy >= 90 ? 3 : sessionAccuracy >= 70 ? 2 : 1;

  const session: SessionData = {
    ...sessionMeta,
    id: `${Date.now()}`,
    date: now,
    accuracy: sessionAccuracy,
    starsEarned: stars,
  };

  // Update streak
  const lastDate = progress.lastPlayDate
    ? new Date(progress.lastPlayDate).toDateString()
    : null;
  const todayStr = new Date().toDateString();
  const yesterdayStr = new Date(Date.now() - 86400000).toDateString();
  let streak = progress.streak;
  if (lastDate === todayStr) {
    // already played today, streak unchanged
  } else if (lastDate === yesterdayStr) {
    streak += 1;
  } else {
    streak = 1;
  }

  return {
    ...progress,
    letterAssessments: assessments,
    sessions: [session, ...progress.sessions].slice(0, 50),
    totalPlayTime: progress.totalPlayTime + sessionMeta.duration,
    lastPlayDate: now,
    streak,
  };
}

// ─── Adaptive Difficulty ──────────────────────────────────────────────────────

export interface AdaptiveSettings {
  speed: number;           // ms per letter fall
  spawnIntervalMs: number;
  distractorRatio: number;
  highlightTarget: boolean;
  autoHint: boolean;
}

export function getAdaptiveSettings(
  assessments: Record<string, LetterAssessment>,
  targetLetterIds: string[],
): AdaptiveSettings {
  const relevant = targetLetterIds
    .map((id) => assessments[id])
    .filter(Boolean);

  // Brand-new player: start very slow so playgroup children can recognise
  // letters and enjoy the game before it gets faster.
  if (relevant.length === 0) {
    return { speed: 9000, spawnIntervalMs: 4000, distractorRatio: 0.15, highlightTarget: true, autoHint: true };
  }

  const avgAccuracy =
    relevant.reduce((s, a) => {
      const acc = a.encounters > 0 ? (a.correct / a.encounters) * 100 : 0;
      return s + acc;
    }, 0) / relevant.length;

  // Speed tiers — all calibrated for young children (3-5 yrs)
  if (avgAccuracy < 50) {
    return { speed: 9000, spawnIntervalMs: 4000, distractorRatio: 0.15, highlightTarget: true, autoHint: true };
  }
  if (avgAccuracy < 70) {
    return { speed: 7500, spawnIntervalMs: 3500, distractorRatio: 0.25, highlightTarget: true, autoHint: false };
  }
  if (avgAccuracy < 85) {
    return { speed: 6000, spawnIntervalMs: 2800, distractorRatio: 0.4,  highlightTarget: false, autoHint: false };
  }
  return   { speed: 4500, spawnIntervalMs: 2200, distractorRatio: 0.55, highlightTarget: false, autoHint: false };
}

// ─── Progress Report Generation ───────────────────────────────────────────────

export interface ProgressReport {
  totalLetters: number;
  masteredCount: number;
  coveragePercent: number;
  strengths: string[];       // letter IDs with mastery >= 4
  weaknesses: string[];      // letter IDs with mastery <= 1 and encounters > 3
  weeklyImprovment: number;  // percentage points improvement this week
  estimatedWeeksLeft: number;
  recommendations: string[];
}

export function generateReport(
  progress: CurriculumProgress,
  allLetterIds: string[],
): ProgressReport {
  const assessments = progress.letterAssessments;
  const totalLetters = allLetterIds.length;
  const mastered = allLetterIds.filter(
    (id) => assessments[id]?.masteryLevel >= 4,
  );
  const weaknesses = allLetterIds.filter(
    (id) =>
      (assessments[id]?.encounters ?? 0) > 3 &&
      (assessments[id]?.masteryLevel ?? 0) <= 1,
  );
  const strengths = mastered.slice(0, 5);

  const recentSessions = progress.sessions.slice(0, 7);
  const recentAvg =
    recentSessions.length > 0
      ? recentSessions.reduce((s, sess) => s + sess.accuracy, 0) /
        recentSessions.length
      : 0;
  const olderSessions = progress.sessions.slice(7, 14);
  const olderAvg =
    olderSessions.length > 0
      ? olderSessions.reduce((s, sess) => s + sess.accuracy, 0) /
        olderSessions.length
      : recentAvg;
  const weeklyImprovment = Math.round(recentAvg - olderAvg);

  const coveragePercent =
    totalLetters > 0 ? Math.round((mastered.length / totalLetters) * 100) : 0;

  const remaining = totalLetters - mastered.length;
  const rate = progress.sessions.length > 0 ? mastered.length / Math.max(progress.sessions.length, 1) : 0.5;
  const estimatedWeeksLeft = rate > 0 ? Math.ceil(remaining / (rate * 5)) : 12;

  const recommendations: string[] = [];
  if (weaknesses.length > 0) {
    recommendations.push(`Practice letters: ${weaknesses.slice(0, 3).join(', ')}`);
  }
  if (progress.streak < 3) {
    recommendations.push('Play every day to build your streak! 🔥');
  }
  if (recentAvg > 85) {
    recommendations.push('Ready for the next level! 🚀');
  }

  return {
    totalLetters,
    masteredCount: mastered.length,
    coveragePercent,
    strengths,
    weaknesses: weaknesses.slice(0, 5),
    weeklyImprovment,
    estimatedWeeksLeft,
    recommendations,
  };
}

// ─── Empty progress factory ───────────────────────────────────────────────────

export function createEmptyProgress(code: LanguageCode): CurriculumProgress {
  return {
    languageCode: code,
    letterAssessments: {},
    completedWorlds: [],
    worldStars: {},
    sessions: [],
    totalPlayTime: 0,
    streak: 0,
    lastPlayDate: '',
  };
}
