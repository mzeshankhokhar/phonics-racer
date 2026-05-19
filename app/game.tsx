import React, {
  useState,
  useRef,
  useCallback,
  useEffect,
} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  Animated,
  GestureResponderEvent,
  Modal,
  Pressable,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSettingsStore, useCurriculumStore } from '../src/store';
import { getLanguagePack, getWorldLetters } from '../src/data';
import { COLORS, SCREEN_WIDTH, SCREEN_HEIGHT, CAR_Y, COLLISION_X, COLLISION_Y } from '../src/constants';
import Road from '../src/components/game/Road';
import Car from '../src/components/game/Car';
import FallingLetter, { FallingLetterHandle } from '../src/components/game/FallingLetter';
import HUD from '../src/components/game/HUD';
import { getAdaptiveSettings } from '../src/engine/AssessmentEngine';
import { getNextPracticeLetters, buildDistractors } from '../src/engine/CurriculumEngine';
import {
  speakLetter, speakTargetIntro, stopSpeech,
  hapticSuccess, hapticError,
  playCorrect, playWrong, playLevelUp, playWorldComplete, playCountdown,
} from '../src/utils/audio';
import { speakCorrect, speakWrong, speakEncouragementPhrase, speakWorldComplete } from '../src/utils/phrases';
import { LetterAssessmentEvent, LetterData } from '../src/types';
import StarRating from '../src/components/ui/StarRating';

const { width: W } = Dimensions.get('window');
const ROAD_LEFT = W * 0.1;
const ROAD_RIGHT = W * 0.9;

interface ActiveLetter {
  id: string;
  letterId: string;
  char: string;
  x: number;
  color: string;
  isTarget: boolean;
  spawnTime: number;
  collected: boolean;
}

type GamePhase = 'countdown' | 'playing' | 'paused' | 'result';

export default function GameScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { worldId, langCode } = useLocalSearchParams<{ worldId: string; langCode: string }>();

  const lang = (langCode as any) || useSettingsStore.getState().primaryLanguage;
  const profileId = useSettingsStore((s) => s.activeProfileId);
  const pack = getLanguagePack(lang);
  const world = pack.worlds.find((w) => w.id === worldId) ?? pack.worlds[0];
  const isRTL = pack.direction === 'rtl';

  const getProgress = useCurriculumStore((s) => s.getProgress);
  const recordSession = useCurriculumStore((s) => s.recordSession);
  const markWorldComplete = useCurriculumStore((s) => s.markWorldComplete);
  const progress = getProgress(lang, profileId);

  // ─── Adaptive settings based on prior performance ──────────────────────────
  const worldLetterIds = getNextPracticeLetters(pack, progress, world.id);
  const adaptive = getAdaptiveSettings(progress.letterAssessments, worldLetterIds);

  // ─── Game state ────────────────────────────────────────────────────────────
  const [phase, setPhase] = useState<GamePhase>('countdown');
  const [countdown, setCountdown] = useState(3);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [streak, setStreak] = useState(0);
  const [activeLetters, setActiveLetters] = useState<ActiveLetter[]>([]);
  const [currentTargetIdx, setCurrentTargetIdx] = useState(0);
  const [collectedCount, setCollectedCount] = useState(0);  // collected of current target
  const [totalCollected, setTotalCollected] = useState(0);
  const [events, setEvents] = useState<LetterAssessmentEvent[]>([]);
  const [flashColor, setFlashColor] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [resultData, setResultData] = useState({ score: 0, accuracy: 0, stars: 0 });

  // ─── Refs (no re-render) ───────────────────────────────────────────────────
  const carXRef = useRef(W / 2);
  const carX = useRef(new Animated.Value(W / 2)).current;
  const letterHandles = useRef<Record<string, FallingLetterHandle>>({});
  const activeLettersRef = useRef<ActiveLetter[]>([]);
  const phaseRef = useRef<GamePhase>('countdown');
  const livesRef = useRef(3);
  const scoreRef = useRef(0);
  const streakRef = useRef(0);
  const eventsRef = useRef<LetterAssessmentEvent[]>([]);
  const sessionStartTime = useRef(Date.now());
  const spawnTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const gameLoopRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const currentTargetIdxRef = useRef(0);
  const collectedCountRef = useRef(0);
  const announcedIdxRef = useRef(-1);
  const COLLECT_PER_LETTER = 3;  // collect a letter 3 times to move on

  // Sync refs with state
  useEffect(() => { activeLettersRef.current = activeLetters; }, [activeLetters]);
  useEffect(() => { phaseRef.current = phase; }, [phase]);
  useEffect(() => { livesRef.current = lives; }, [lives]);

  // ─── Target letter ─────────────────────────────────────────────────────────
  const targetLetterId = worldLetterIds[currentTargetIdx] ?? worldLetterIds[0];
  const targetLetterData: LetterData | null =
    pack.letters.find((l) => l.id === targetLetterId) ?? null;

  // ─── Countdown ─────────────────────────────────────────────────────────────
  useEffect(() => {
    if (phase !== 'countdown') return;
    if (countdown <= 0) {
      setPhase('playing');
      return;
    }
    playCountdown();
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, countdown]);

  // ─── Announce target letter in game language when it changes ─────────────
  useEffect(() => {
    if (phase !== 'playing' || !targetLetterData) return;
    if (announcedIdxRef.current === currentTargetIdx) return;
    announcedIdxRef.current = currentTargetIdx;

    const template = pack.targetPhrases[0] ?? 'Catch {letter}!';
    // RTL languages (Urdu, Arabic): use the example word in the catch phrase
    // so TTS says "تربوز پکڑو!" (catch the watermelon!) instead of just "ت پکڑو!"
    // which is hard for TTS engines to pronounce clearly.
    const catchKey = pack.direction === 'rtl'
      ? targetLetterData.exampleWord
      : targetLetterData.char;
    const catchPhrase = template.replace('{letter}', catchKey);
    const t = setTimeout(() => {
      speakTargetIntro(catchPhrase, targetLetterData.letterName, targetLetterData.exampleWord, lang);
    }, 400);
    return () => clearTimeout(t);
  }, [phase, currentTargetIdx, targetLetterData]);

  // ─── Car touch control ────────────────────────────────────────────────────
  const handleTouchMove = useCallback((e: GestureResponderEvent) => {
    if (phaseRef.current !== 'playing') return;
    const newX = Math.max(ROAD_LEFT + 32, Math.min(ROAD_RIGHT - 32, e.nativeEvent.pageX));
    carXRef.current = newX;
    carX.setValue(newX); // instant — no animation delay so finger and car stay in sync
  }, []);

  // ─── Spawn letter ─────────────────────────────────────────────────────────
  const spawnLetter = useCallback(() => {
    if (phaseRef.current !== 'playing') return;

    const targetId = worldLetterIds[currentTargetIdxRef.current] ?? worldLetterIds[0];
    const targetData = pack.letters.find((l) => l.id === targetId);
    if (!targetData) return;

    // Decide: target or distractor?
    const isTarget = Math.random() > adaptive.distractorRatio;

    let letterId = targetId;
    let letterData = targetData;

    if (!isTarget) {
      const distractors = buildDistractors(pack, new Set([targetId]), 1);
      const dId = distractors[0] ?? targetId;
      const dData = pack.letters.find((l) => l.id === dId);
      if (dData) { letterId = dId; letterData = dData; }
    }

    // Random lane
    const lane = Math.floor(Math.random() * 4);
    const laneWidth = (ROAD_RIGHT - ROAD_LEFT) / 4;
    const x = ROAD_LEFT + laneWidth * lane + laneWidth / 2;

    const newLetter: ActiveLetter = {
      id: `${Date.now()}_${Math.random()}`,
      letterId,
      char: letterData.char,
      x,
      color: letterData.color,
      isTarget: letterId === targetId,
      spawnTime: Date.now(),
      collected: false,
    };

    setActiveLetters((prev) => [...prev, newLetter]);
  }, [pack, worldLetterIds, adaptive]);

  // ─── Spawn loop ───────────────────────────────────────────────────────────
  useEffect(() => {
    if (phase !== 'playing') {
      if (spawnTimerRef.current) clearInterval(spawnTimerRef.current);
      return;
    }

    // Spawn first immediately
    spawnLetter();
    spawnTimerRef.current = setInterval(spawnLetter, adaptive.spawnIntervalMs);
    return () => {
      if (spawnTimerRef.current) clearInterval(spawnTimerRef.current);
    };
  }, [phase, adaptive.spawnIntervalMs]);

  // ─── Collision detection loop ─────────────────────────────────────────────
  useEffect(() => {
    if (phase !== 'playing') {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
      return;
    }

    gameLoopRef.current = setInterval(() => {
      const carPos = carXRef.current;
      const letters = activeLettersRef.current;
      let changed = false;

      for (const letter of letters) {
        if (letter.collected) continue;
        const handle = letterHandles.current[letter.id];
        if (!handle) continue;

        const letterY = handle.getCurrentY();
        const dx = Math.abs(carPos - letter.x);
        const dy = Math.abs(CAR_Y - letterY);

        if (dx < COLLISION_X && dy < COLLISION_Y) {
          letter.collected = true;
          handle.stop();
          changed = true;

          const reactionMs = Date.now() - letter.spawnTime;

          if (letter.isTarget) {
            // ✅ Correct!
            hapticSuccess();
            playCorrect();
            setTimeout(() => speakCorrect(lang), 600);
            const pts = reactionMs < 1000 ? 15 : 10;
            const newStreak = streakRef.current + 1;
            streakRef.current = newStreak;
            scoreRef.current += pts + (newStreak >= 5 ? 10 : newStreak >= 3 ? 5 : 0);
            setScore(scoreRef.current);
            setStreak(newStreak);
            setFlashColor(COLORS.success);
            setTimeout(() => setFlashColor(null), 200);

            eventsRef.current.push({ letterId: letter.letterId, correct: true, reactionTimeMs: reactionMs });

            // Speak the letter
            const lData = pack.letters.find((l) => l.id === letter.letterId);
            if (lData) speakLetter(lData.letterName, lData.exampleWord, lang);

            // Check if we've collected enough of this target
            collectedCountRef.current += 1;
            if (collectedCountRef.current >= COLLECT_PER_LETTER) {
              collectedCountRef.current = 0;
              const nextIdx = currentTargetIdxRef.current + 1;
              currentTargetIdxRef.current = nextIdx;
              setCurrentTargetIdx(nextIdx);
              setCollectedCount(0);
              playLevelUp();

              if (nextIdx >= worldLetterIds.length) {
                // All letters done! Level complete
                endGame(true);
                return;
              } else {
                const nextLetter = pack.letters.find((l) => l.id === worldLetterIds[nextIdx]);
                if (nextLetter) {
                  speakEncouragementPhrase(lang);
                }
              }
            } else {
              setCollectedCount(collectedCountRef.current);
            }
            setTotalCollected((c) => c + 1);
          } else {
            // ❌ Wrong letter
            hapticError();
            playWrong();
            setTimeout(() => speakWrong(lang), 400);
            streakRef.current = 0;
            setStreak(0);
            setFlashColor(COLORS.danger);
            setTimeout(() => setFlashColor(null), 300);
            scoreRef.current = Math.max(0, scoreRef.current - 5);
            setScore(scoreRef.current);
            eventsRef.current.push({ letterId: letter.letterId, correct: false, reactionTimeMs: reactionMs });

            livesRef.current -= 1;
            setLives(livesRef.current);
            if (livesRef.current <= 0) {
              endGame(false);
              return;
            }
          }
        }
      }

      if (changed) {
        setActiveLetters([...letters]);
      }
    }, 50);

    return () => {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    };
  }, [phase]);

  // ─── End game ─────────────────────────────────────────────────────────────
  const endGame = useCallback((completed: boolean) => {
    phaseRef.current = 'result';
    setPhase('result');
    stopSpeech();
    if (spawnTimerRef.current) clearInterval(spawnTimerRef.current);
    if (gameLoopRef.current) clearInterval(gameLoopRef.current);

    const duration = Math.round((Date.now() - sessionStartTime.current) / 1000);
    const allEvents = eventsRef.current;
    const totalE = allEvents.length;
    const correctE = allEvents.filter((e) => e.correct).length;
    const accuracy = totalE > 0 ? Math.round((correctE / totalE) * 100) : 0;
    const finalScore = scoreRef.current;
    const stars = accuracy >= 90 ? 3 : accuracy >= 70 ? 2 : 1;

    // Record in store
    recordSession(lang, profileId, allEvents, {
      languageCode: lang,
      worldId: world.id,
      duration,
      lettersCollected: correctE,
      accuracy,
      score: finalScore,
      starsEarned: stars,
    });

    if (completed) {
      markWorldComplete(lang, profileId, world.id, stars);
      playWorldComplete();
      setTimeout(() => speakWorldComplete(lang), 500);
    }

    setResultData({ score: finalScore, accuracy, stars });
    setShowResult(true);
  }, [lang, profileId, world, pack, recordSession, markWorldComplete]);

  // ─── Pause ────────────────────────────────────────────────────────────────
  const pauseGame = useCallback(() => {
    if (phaseRef.current === 'playing') {
      phaseRef.current = 'paused';
      setPhase('paused');
      stopSpeech();
    } else if (phaseRef.current === 'paused') {
      phaseRef.current = 'playing';
      setPhase('playing');
    }
  }, []);

  // ─── Letter removed from screen ───────────────────────────────────────────
  const handleLetterBottom = useCallback((id: string) => {
    const letter = activeLettersRef.current.find((l) => l.id === id);
    if (letter && !letter.collected && letter.isTarget) {
      // Missed a target letter
      eventsRef.current.push({ letterId: letter.letterId, correct: false, reactionTimeMs: -1 });
    }
    delete letterHandles.current[id];
    setActiveLetters((prev) => prev.filter((l) => l.id !== id));
  }, []);

  const handleLetterRef = useCallback((id: string, handle: FallingLetterHandle) => {
    letterHandles.current[id] = handle;
  }, []);

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <View style={styles.container}>
      <Road
        speed={700}
        running={phase === 'playing'}
        worldBgColor={world.backgroundColor}
        worldRoadColor={world.roadColor}
      />

      {/* Touch control layer */}
      <View
        style={styles.touchLayer}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderMove={handleTouchMove}
        onResponderGrant={handleTouchMove}
      />

      {/* Falling letters */}
      {activeLetters
        .filter((l) => !l.collected)
        .map((letter) => (
          <FallingLetter
            key={letter.id}
            id={letter.id}
            char={letter.char}
            x={letter.x}
            color={letter.color}
            isTarget={letter.isTarget}
            fallDurationMs={adaptive.speed}
            onReachBottom={handleLetterBottom}
            onRef={handleLetterRef}
          />
        ))}

      {/* Car */}
      <Animated.View
        style={[
          styles.carWrapper,
          { transform: [{ translateX: carX.interpolate({ inputRange: [0, W], outputRange: [-W / 2, W / 2] }) }] },
        ]}
      >
        <Car x={W / 2} y={CAR_Y} />
      </Animated.View>

      {/* Flash overlay for feedback */}
      {flashColor && (
        <View style={[styles.flash, { backgroundColor: flashColor }]} pointerEvents="none" />
      )}

      {/* HUD */}
      <HUD
        score={score}
        lives={lives}
        maxLives={3}
        targetLetter={targetLetterData}
        streak={streak}
        isRTL={isRTL}
        onPause={pauseGame}
      />

      {/* Progress bar for current target */}
      {targetLetterData && (
        <View style={[styles.targetProgress, { bottom: insets.bottom + 20 }]}>
          <Text style={styles.progressLabel}>
            {pack.direction === 'rtl' ? 'پیشرفت' : 'Progress'}: {currentTargetIdx + 1}/{worldLetterIds.length}
          </Text>
          <View style={styles.dotRow}>
            {Array.from({ length: COLLECT_PER_LETTER }, (_, i) => (
              <View
                key={i}
                style={[styles.dot, i < collectedCount && styles.dotFilled]}
              />
            ))}
          </View>
        </View>
      )}

      {/* Countdown overlay */}
      {phase === 'countdown' && (
        <View style={styles.overlay}>
          <Text style={styles.countdownNum}>{countdown > 0 ? countdown : '🏁'}</Text>
          <Text style={styles.countdownLabel}>
            {countdown > 0 ? 'Get Ready!' : "Let's Go!"}
          </Text>
        </View>
      )}

      {/* Paused overlay */}
      {phase === 'paused' && (
        <View style={styles.overlay}>
          <Text style={styles.overlayTitle}>⏸ Paused</Text>
          <Pressable onPress={pauseGame} style={styles.overlayBtn}>
            <Text style={styles.overlayBtnText}>▶ Continue</Text>
          </Pressable>
          <Pressable onPress={() => { stopSpeech(); router.back(); }} style={[styles.overlayBtn, styles.overlayBtnSecondary]}>
            <Text style={[styles.overlayBtnText, { color: COLORS.textSecondary }]}>🏠 Home</Text>
          </Pressable>
        </View>
      )}

      {/* Result modal */}
      <Modal transparent visible={showResult} animationType="slide">
        <View style={styles.resultOverlay}>
          <LinearGradient
            colors={[COLORS.primaryDark, COLORS.primary]}
            style={styles.resultCard}
          >
            <Text style={styles.resultEmoji}>
              {resultData.accuracy >= 80 ? '🏆' : resultData.accuracy >= 60 ? '🎉' : '💪'}
            </Text>
            <Text style={styles.resultTitle}>
              {resultData.accuracy >= 80 ? 'Amazing!' : resultData.accuracy >= 60 ? 'Well done!' : 'Keep practicing!'}
            </Text>
            <StarRating stars={resultData.stars} size={36} />
            <View style={styles.resultStats}>
              <View style={styles.resultStat}>
                <Text style={styles.resultStatNum}>{resultData.score}</Text>
                <Text style={styles.resultStatLabel}>Score</Text>
              </View>
              <View style={styles.resultStat}>
                <Text style={styles.resultStatNum}>{resultData.accuracy}%</Text>
                <Text style={styles.resultStatLabel}>Accuracy</Text>
              </View>
              <View style={styles.resultStat}>
                <Text style={styles.resultStatNum}>{totalCollected}</Text>
                <Text style={styles.resultStatLabel}>Collected</Text>
              </View>
            </View>
            <Pressable
              onPress={() => { setShowResult(false); router.back(); }}
              style={styles.resultBtn}
            >
              <Text style={styles.resultBtnText}>🗺 World Map</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setShowResult(false);
                // Reset game state for replay
                setPhase('countdown');
                setCountdown(3);
                setScore(0);
                setLives(3);
                setStreak(0);
                setActiveLetters([]);
                setCurrentTargetIdx(0);
                setCollectedCount(0);
                setTotalCollected(0);
                setEvents([]);
                eventsRef.current = [];
                scoreRef.current = 0;
                livesRef.current = 3;
                streakRef.current = 0;
                currentTargetIdxRef.current = 0;
                collectedCountRef.current = 0;
                sessionStartTime.current = Date.now();
              }}
              style={[styles.resultBtn, styles.resultBtnSecondary]}
            >
              <Text style={styles.resultBtnText}>🔄 Play Again</Text>
            </Pressable>
          </LinearGradient>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  touchLayer: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    zIndex: 5,
  },
  carWrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    zIndex: 10,
    pointerEvents: 'none',
  },
  flash: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    opacity: 0.25,
    zIndex: 18,
  },
  overlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.75)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 50,
    gap: 16,
  },
  countdownNum: {
    fontSize: 96,
    fontWeight: '900',
    color: '#FFFFFF',
    textShadowColor: COLORS.primary,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  countdownLabel: { fontSize: 24, color: 'rgba(255,255,255,0.9)', fontWeight: '700' },
  overlayTitle: { fontSize: 36, color: '#FFFFFF', fontWeight: '900' },
  overlayBtn: {
    backgroundColor: COLORS.secondary,
    borderRadius: 16,
    paddingHorizontal: 32,
    paddingVertical: 14,
    minWidth: 200,
    alignItems: 'center',
  },
  overlayBtnSecondary: { backgroundColor: 'rgba(255,255,255,0.15)' },
  overlayBtnText: { fontSize: 18, fontWeight: '800', color: '#FFFFFF' },
  targetProgress: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 15,
  },
  progressLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    fontWeight: '600',
    marginBottom: 6,
  },
  dotRow: { flexDirection: 'row', gap: 8 },
  dot: {
    width: 12, height: 12, borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderWidth: 1.5, borderColor: '#FFFFFF',
  },
  dotFilled: { backgroundColor: COLORS.starGold },
  // Result modal
  resultOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  resultCard: {
    width: '100%',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 32,
    alignItems: 'center',
    gap: 16,
  },
  resultEmoji: { fontSize: 64 },
  resultTitle: { fontSize: 28, fontWeight: '900', color: '#FFFFFF' },
  resultStats: {
    flexDirection: 'row',
    gap: 24,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 20,
    paddingHorizontal: 24,
    paddingVertical: 16,
    width: '100%',
    justifyContent: 'space-around',
  },
  resultStat: { alignItems: 'center' },
  resultStatNum: { fontSize: 28, fontWeight: '900', color: COLORS.starGold },
  resultStatLabel: { fontSize: 12, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  resultBtn: {
    backgroundColor: COLORS.secondary,
    borderRadius: 16,
    paddingHorizontal: 32,
    paddingVertical: 14,
    width: '100%',
    alignItems: 'center',
  },
  resultBtnSecondary: { backgroundColor: 'rgba(255,255,255,0.15)', marginTop: -8 },
  resultBtnText: { fontSize: 17, fontWeight: '800', color: '#FFFFFF' },
});
