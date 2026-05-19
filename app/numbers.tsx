import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, Pressable, ScrollView,
  Animated, Dimensions, Modal,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSettingsStore } from '../src/store';
import { getNumberPack } from '../src/data/numbers';
import { NumberData } from '../src/types';
import { LanguageCode } from '../src/types';
import { COLORS } from '../src/constants';
import { hapticLight, hapticSuccess, hapticError, speakText, stopSpeech } from '../src/utils/audio';
import { speakCorrect, speakWrong } from '../src/utils/phrases';

const { width: W } = Dimensions.get('window');
const QUIZ_LIMIT = 10;

function speakNum(num: NumberData, lang: string) {
  speakText(num.ttsText ?? num.name, lang as LanguageCode);
}

// ─── Ten-frame (2 rows of 5 filled/empty circles) ────────────────────────────
function TenFrame({ count, color, dotSize = 26 }: { count: number; color: string; dotSize?: number }) {
  const n = Math.min(count, 20);
  const gap = Math.round(dotSize * 0.28);

  function Row({ from }: { from: number }) {
    return (
      <View style={{ flexDirection: 'row', gap }}>
        {Array.from({ length: 5 }, (_, i) => (
          <View key={i} style={{
            width: dotSize, height: dotSize, borderRadius: dotSize / 2,
            backgroundColor: from + i < n ? color : 'rgba(255,255,255,0.15)',
            borderWidth: 1.5,
            borderColor: from + i < n ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.2)',
          }} />
        ))}
      </View>
    );
  }

  if (n <= 10) {
    return (
      <View style={{ gap, alignItems: 'center' }}>
        <Row from={0} />
        <Row from={5} />
      </View>
    );
  }
  // 11-20: two separate ten-frames
  return (
    <View style={{ gap: gap * 2, alignItems: 'center' }}>
      <View style={{ gap, alignItems: 'center' }}>
        <Row from={0} />
        <Row from={5} />
      </View>
      <View style={{ gap, alignItems: 'center' }}>
        {[0, 5].map((from) => (
          <View key={from} style={{ flexDirection: 'row', gap }}>
            {Array.from({ length: 5 }, (_, i) => (
              <View key={i} style={{
                width: dotSize, height: dotSize, borderRadius: dotSize / 2,
                backgroundColor: 10 + from + i < n ? color : 'rgba(255,255,255,0.15)',
                borderWidth: 1.5,
                borderColor: 10 + from + i < n ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.2)',
              }} />
            ))}
          </View>
        ))}
      </View>
    </View>
  );
}

// ─── Card pop ─────────────────────────────────────────────────────────────────
function useCardPop() {
  const scale = useRef(new Animated.Value(1)).current;
  function pop() {
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.92, duration: 70, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, friction: 4, tension: 180, useNativeDriver: true }),
    ]).start();
  }
  return { scale, pop };
}

// ─── Grid tile — 2 per row, big and clear for children ───────────────────────
const TILE_W = (W - 48) / 2;   // 2 columns, 12px padding each side + 12px gap

function NumTile({ num, onPress }: { num: NumberData; onPress: (n: NumberData) => void }) {
  const { scale, pop } = useCardPop();
  return (
    <Pressable onPress={() => { pop(); hapticLight(); onPress(num); }}>
      <Animated.View style={{
        width: TILE_W, height: TILE_W * 0.85, borderRadius: 24,
        backgroundColor: num.color, alignItems: 'center', justifyContent: 'center',
        gap: 6, transform: [{ scale }],
        shadowColor: '#000', shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.35, shadowRadius: 8, elevation: 8,
      }}>
        <Text style={{ fontSize: TILE_W * 0.52, fontWeight: '900', color: '#fff', lineHeight: TILE_W * 0.58 }}>
          {num.char}
        </Text>
        <Text style={{ fontSize: 18, color: 'rgba(255,255,255,0.95)', fontWeight: '800' }} numberOfLines={1}>
          {num.name}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

// ─── Full-screen number card ──────────────────────────────────────────────────
function BigNumCard({
  numbers, startIdx, lang, onClose,
}: { numbers: NumberData[]; startIdx: number; lang: string; onClose?: () => void }) {
  const [idx, setIdx] = useState(startIdx);
  const current = numbers[idx];
  const { scale, pop } = useCardPop();

  useEffect(() => {
    speakNum(current, lang);
  }, [idx]);

  function go(dir: 1 | -1) {
    const next = idx + dir;
    if (next < 0 || next >= numbers.length) return;
    pop(); hapticLight(); setIdx(next);
  }

  const dotSize = current.value <= 10 ? 32 : 24;

  return (
    <Animated.View style={[s.bigCard, { backgroundColor: current.color, transform: [{ scale }] }]}>
      {/* Tap zones */}
      <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
        <View style={{ flexDirection: 'row', flex: 1 }} pointerEvents="box-none">
          <Pressable style={s.tapZone} onPress={() => go(-1)}>
            {idx > 0 && <Text style={s.tapArrow}>‹</Text>}
          </Pressable>
          <Pressable style={[s.tapZone, { alignItems: 'flex-end' }]} onPress={() => go(1)}>
            {idx < numbers.length - 1 && <Text style={s.tapArrow}>›</Text>}
          </Pressable>
        </View>
      </View>

      {onClose && (
        <Pressable onPress={onClose} style={s.closePill} hitSlop={10}>
          <Text style={s.closeTxt}>✕ Close</Text>
        </Pressable>
      )}

      <Text style={s.bigNum}>{current.char}</Text>
      <Text style={s.bigName}>{current.name}</Text>

      <View style={s.tenFrameBox}>
        <TenFrame count={current.value} color={current.color} dotSize={dotSize} />
      </View>

      <Pressable onPress={() => { hapticLight(); speakNum(current, lang); }} style={s.hearBtn}>
        <Text style={s.hearTxt}>🔊  Hear it!</Text>
      </Pressable>

      <Text style={s.cardCounter}>{idx + 1} / {numbers.length}</Text>
    </Animated.View>
  );
}

// ─── Grid mode ────────────────────────────────────────────────────────────────
function GridMode({ numbers, lang }: { numbers: NumberData[]; lang: string }) {
  const { top: safeTop } = useSafeAreaInsets();
  const [showAll, setShowAll] = useState(false);
  const [detail, setDetail] = useState<{ num: NumberData; idx: number } | null>(null);

  const visible = showAll ? numbers : numbers.slice(0, 10);
  // For "show more", idx in full list
  function tilePressed(num: NumberData) {
    const idx = numbers.findIndex((n) => n.value === num.value);
    setDetail({ num, idx });
  }

  return (
    <>
      <ScrollView contentContainerStyle={s.grid} showsVerticalScrollIndicator={false}>
        {/* Range label */}
        <View style={s.rangeLabel}>
          <Text style={s.rangeTxt}>{showAll ? '1 – 20' : '1 – 10'}</Text>
        </View>

        {visible.map((n) => (
          <NumTile key={n.value} num={n} onPress={tilePressed} />
        ))}

        {/* Toggle 11-20 */}
        <Pressable
          onPress={() => { hapticLight(); setShowAll((v) => !v); }}
          style={s.moreBtn}
        >
          <Text style={s.moreTxt}>{showAll ? '▲ Show 1–10 only' : '▼ Show 11–20 too'}</Text>
        </Pressable>
      </ScrollView>

      <Modal transparent visible={!!detail} animationType="fade" onRequestClose={() => setDetail(null)}>
        <View style={[s.modalBg, { paddingTop: safeTop + 12 }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setDetail(null)} />
          <BigNumCard
            numbers={numbers}
            startIdx={detail?.idx ?? 0}
            lang={lang}
            onClose={() => setDetail(null)}
          />
        </View>
      </Modal>
    </>
  );
}

// ─── Flashcard mode ───────────────────────────────────────────────────────────
function FlashcardMode({ numbers, lang }: { numbers: NumberData[]; lang: string }) {
  const [idx, setIdx] = useState(0);
  const current = numbers[idx];
  const { scale, pop } = useCardPop();

  useEffect(() => {
    const t = setTimeout(() => speakNum(current, lang), 500);
    return () => clearTimeout(t);
  }, [idx]);

  function go(dir: 1 | -1) {
    const next = idx + dir;
    if (next < 0 || next >= numbers.length) return;
    pop(); hapticLight(); setIdx(next);
  }

  const dotSize = current.value <= 10 ? 30 : 22;

  return (
    <View style={{ flex: 1, paddingHorizontal: 12, paddingTop: 4, paddingBottom: 8, gap: 6 }}>
      {/* Progress bar */}
      <View style={s.progressBg}>
        <View style={[s.progressFill, { width: `${((idx + 1) / numbers.length) * 100}%` as any }]} />
      </View>

      {/* Card fills remaining space */}
      <Animated.View style={[s.bigCard, { backgroundColor: current.color, transform: [{ scale }] }]}>
        <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
          <View style={{ flexDirection: 'row', flex: 1 }} pointerEvents="box-none">
            <Pressable style={s.tapZone} onPress={() => go(-1)}>
              {idx > 0 && <Text style={s.tapArrow}>‹</Text>}
            </Pressable>
            <Pressable style={[s.tapZone, { alignItems: 'flex-end' }]} onPress={() => go(1)}>
              {idx < numbers.length - 1 && <Text style={s.tapArrow}>›</Text>}
            </Pressable>
          </View>
        </View>

        <Text style={s.bigNum}>{current.char}</Text>
        <Text style={s.bigName}>{current.name}</Text>

        <View style={s.tenFrameBox}>
          <TenFrame count={current.value} color={current.color} dotSize={dotSize} />
        </View>

        <Pressable onPress={() => { hapticLight(); speakNum(current, lang); }} style={s.hearBtn}>
          <Text style={s.hearTxt}>🔊  Hear it!</Text>
        </Pressable>

        <Text style={s.cardCounter}>{idx + 1} / {numbers.length}</Text>
      </Animated.View>

      <Text style={s.tapHint}>tap left ‹  ›  right to change</Text>
    </View>
  );
}

// ─── Count quiz ───────────────────────────────────────────────────────────────
function CountQuiz({ numbers, lang }: { numbers: NumberData[]; lang: string }) {
  const pool = numbers.filter((n) => n.value <= QUIZ_LIMIT);

  function next() {
    return pool[Math.floor(Math.random() * pool.length)];
  }
  function makeChoices(t: NumberData) {
    return [t, ...pool.filter((n) => n.value !== t.value).sort(() => Math.random() - 0.5).slice(0, 3)]
      .sort(() => Math.random() - 0.5);
  }

  const [target, setTarget] = useState(next);
  const [choices, setChoices] = useState(() => makeChoices(target));
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [total, setTotal] = useState(0);

  function pick(n: NumberData) {
    if (selected !== null) return;
    setSelected(n.value);
    setTotal((t) => t + 1);
    speakNum(n, lang);
    const correct = n.value === target.value;
    if (correct) {
      hapticSuccess(); setScore((s) => s + 1);
      setTimeout(() => speakCorrect(lang as LanguageCode), 700);
    } else {
      hapticError();
      setTimeout(() => speakWrong(lang as LanguageCode), 700);
    }
    setTimeout(() => {
      const t = next(); setTarget(t); setChoices(makeChoices(t)); setSelected(null);
    }, correct ? 1800 : 3200);
  }

  const dotSize = target.value <= 5 ? 44 : target.value <= 10 ? 38 : 30;

  return (
    <View style={{ flex: 1, paddingHorizontal: 14, gap: 10 }}>
      <ScoreBar score={score} total={total} />
      <Text style={s.quizQ}>How many? 👆</Text>

      {/* Big ten-frame */}
      <View style={[s.countBox, { borderColor: target.color }]}>
        <TenFrame count={target.value} color={target.color} dotSize={dotSize} />
      </View>

      {/* 2×2 choices — just number + name, NO dots */}
      <View style={s.choiceGrid}>
        {[choices.slice(0, 2), choices.slice(2, 4)].map((row, ri) => (
          <View key={ri} style={s.choiceRow}>
            {row.map((n) => {
              const isSel = selected === n.value;
              const isOk = n.value === target.value;
              const bg = selected !== null ? (isOk ? COLORS.success : isSel ? COLORS.danger : n.color) : n.color;
              return (
                <Pressable key={n.value} onPress={() => pick(n)} style={[s.choiceBtn, { backgroundColor: bg }]}>
                  <Text style={s.choiceNum}>{n.char}</Text>
                  <Text style={s.choiceName}>{n.name}</Text>
                  {selected !== null && isOk && <Text style={s.tick}>✓</Text>}
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}

// ─── Hear quiz ────────────────────────────────────────────────────────────────
function HearQuiz({ numbers, lang }: { numbers: NumberData[]; lang: string }) {
  const pool = numbers.filter((n) => n.value <= QUIZ_LIMIT);

  function next() { return pool[Math.floor(Math.random() * pool.length)]; }
  function makeChoices(t: NumberData) {
    return [t, ...pool.filter((n) => n.value !== t.value).sort(() => Math.random() - 0.5).slice(0, 3)]
      .sort(() => Math.random() - 0.5);
  }

  const [target, setTarget] = useState(next);
  const [choices, setChoices] = useState(() => makeChoices(target));
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => speakNum(target, lang), 400);
    return () => clearTimeout(t);
  }, [target]);

  function pick(n: NumberData) {
    if (selected !== null) return;
    setSelected(n.value);
    setTotal((t) => t + 1);
    speakNum(n, lang);
    const correct = n.value === target.value;
    if (correct) {
      hapticSuccess(); setScore((s) => s + 1);
      setTimeout(() => speakCorrect(lang as LanguageCode), 700);
    } else {
      hapticError();
      setTimeout(() => speakWrong(lang as LanguageCode), 700);
    }
    setTimeout(() => {
      const t = next(); setTarget(t); setChoices(makeChoices(t)); setSelected(null);
    }, correct ? 1800 : 3200);
  }

  return (
    <View style={{ flex: 1, paddingHorizontal: 14, gap: 12 }}>
      <ScoreBar score={score} total={total} />
      <Text style={s.quizQ}>Tap the number you hear! 🔊</Text>

      <Pressable
        onPress={() => { if (selected === null) speakNum(target, lang); }}
        style={[s.speakBtn, selected !== null && { opacity: 0.4 }]}
      >
        <Text style={s.speakTxt}>🔊  Play Sound</Text>
      </Pressable>

      {/* 2×2 big choices — number + name only, big and clear */}
      <View style={s.choiceGrid}>
        {[choices.slice(0, 2), choices.slice(2, 4)].map((row, ri) => (
          <View key={ri} style={s.choiceRow}>
            {row.map((n) => {
              const isSel = selected === n.value;
              const isOk = n.value === target.value;
              const bg = selected !== null ? (isOk ? COLORS.success : isSel ? COLORS.danger : n.color) : n.color;
              return (
                <Pressable key={n.value} onPress={() => pick(n)} style={[s.hearBtn2, { backgroundColor: bg }]}>
                  <Text style={s.hearNum}>{n.char}</Text>
                  <Text style={s.hearName}>{n.name}</Text>
                  {selected !== null && isOk && <Text style={s.tick}>✓</Text>}
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}

function ScoreBar({ score, total }: { score: number; total: number }) {
  return (
    <View style={s.scorePill}>
      <Text style={s.scoreTxt}>⭐ {score} / {total}</Text>
    </View>
  );
}

// ─── Main screen ──────────────────────────────────────────────────────────────
type Mode = 'grid' | 'flashcard' | 'count' | 'hear';

export default function NumbersScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { langCode } = useLocalSearchParams<{ langCode?: string }>();
  const storeLang = useSettingsStore((s) => s.primaryLanguage);
  const lang = (langCode ?? storeLang) as string;
  const pack = getNumberPack(lang);
  const [mode, setMode] = useState<Mode>('grid');

  const MODES: { key: Mode; label: string; emoji: string }[] = [
    { key: 'grid',      label: pack.numbersName, emoji: '🔢' },
    { key: 'flashcard', label: 'Cards',          emoji: '🃏' },
    { key: 'count',     label: 'Count!',         emoji: '👆' },
    { key: 'hear',      label: 'Listen',         emoji: '🔊' },
  ];

  return (
    <LinearGradient colors={['#0f0c29', '#302b63', '#24243e']} style={[s.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={s.header}>
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Text style={s.backTxt}>← Back</Text>
        </Pressable>
        <Text style={s.headerTitle}>{pack.numbersName} &nbsp;🔢</Text>
        <Text style={s.headerSub}>1–20</Text>
      </View>

      {/* Tabs */}
      <View style={s.tabs}>
        {MODES.map((m) => (
          <Pressable
            key={m.key}
            onPress={() => { hapticLight(); setMode(m.key); }}
            style={[s.tab, mode === m.key && s.tabActive]}
          >
            <Text style={s.tabEmoji}>{m.emoji}</Text>
            <Text style={[s.tabLabel, mode === m.key && s.tabLabelActive]}>{m.label}</Text>
          </Pressable>
        ))}
      </View>

      {/* Content fills all remaining space */}
      {mode === 'grid'      && <GridMode      numbers={pack.numbers} lang={lang} />}
      {mode === 'flashcard' && <FlashcardMode numbers={pack.numbers} lang={lang} />}
      {mode === 'count'     && <CountQuiz     numbers={pack.numbers} lang={lang} />}
      {mode === 'hear'      && <HearQuiz      numbers={pack.numbers} lang={lang} />}
    </LinearGradient>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },

  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingBottom: 8, gap: 10,
  },
  backTxt: { fontSize: 16, color: 'rgba(255,255,255,0.8)', fontWeight: '600' },
  headerTitle: { flex: 1, fontSize: 24, fontWeight: '900', color: '#fff' },
  headerSub: { fontSize: 14, color: 'rgba(255,255,255,0.5)', fontWeight: '600' },

  tabs: {
    flexDirection: 'row', marginHorizontal: 12, marginBottom: 8,
    backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 16, padding: 4, gap: 3,
  },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 9, borderRadius: 12, gap: 2 },
  tabActive: { backgroundColor: '#fff' },
  tabEmoji: { fontSize: 18 },
  tabLabel: { fontSize: 10, fontWeight: '800', color: 'rgba(255,255,255,0.75)' },
  tabLabelActive: { color: COLORS.primary },

  // Grid
  grid: {
    flexDirection: 'row', flexWrap: 'wrap',
    paddingHorizontal: 12, gap: 12, paddingBottom: 20,
  },
  rangeLabel: {
    width: '100%', alignItems: 'center', paddingVertical: 4,
  },
  rangeTxt: {
    fontSize: 15, fontWeight: '700', color: 'rgba(255,255,255,0.5)',
    letterSpacing: 1,
  },
  moreBtn: {
    width: '100%', alignItems: 'center', paddingVertical: 14,
    backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 16,
    marginTop: 4,
  },
  moreTxt: { fontSize: 15, fontWeight: '700', color: 'rgba(255,255,255,0.75)' },

  // Big card (flashcard + modal)
  bigCard: {
    flex: 1, borderRadius: 32, alignItems: 'center', justifyContent: 'center',
    gap: 10, paddingVertical: 24, paddingHorizontal: 20,
    shadowColor: '#000', shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4, shadowRadius: 16, elevation: 12,
  },
  bigNum: { fontSize: 160, fontWeight: '900', color: '#fff', lineHeight: 170 },
  bigName: { fontSize: 36, fontWeight: '900', color: '#fff' },
  tenFrameBox: {
    backgroundColor: 'rgba(0,0,0,0.15)', borderRadius: 20,
    padding: 16, alignItems: 'center',
  },
  hearBtn: {
    backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: 18,
    paddingHorizontal: 32, paddingVertical: 14, marginTop: 4,
  },
  hearTxt: { fontSize: 18, color: '#fff', fontWeight: '900' },
  cardCounter: { fontSize: 15, color: 'rgba(255,255,255,0.6)', fontWeight: '700' },
  closePill: {
    position: 'absolute', top: 14, right: 14,
    backgroundColor: 'rgba(0,0,0,0.25)', borderRadius: 20,
    paddingHorizontal: 14, paddingVertical: 6,
  },
  closeTxt: { color: '#fff', fontSize: 13, fontWeight: '700' },
  tapZone: { flex: 1, justifyContent: 'center', paddingHorizontal: 12 },
  tapArrow: { fontSize: 52, color: 'rgba(255,255,255,0.25)', fontWeight: '200' },
  tapHint: { fontSize: 13, color: 'rgba(255,255,255,0.4)', textAlign: 'center', paddingBottom: 4 },

  // Modal
  modalBg: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.75)',
    padding: 16, justifyContent: 'center',
  },

  // Flashcard progress
  progressBg: {
    height: 7, borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.15)', marginHorizontal: 4,
  },
  progressFill: { height: 7, borderRadius: 4, backgroundColor: COLORS.starGold },

  // Quiz shared
  scorePill: {
    alignSelf: 'center', backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 20, paddingHorizontal: 28, paddingVertical: 8,
  },
  scoreTxt: { fontSize: 20, fontWeight: '900', color: COLORS.starGold },
  quizQ: { fontSize: 20, fontWeight: '800', color: '#fff', textAlign: 'center' },

  // Count quiz
  countBox: {
    backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 24,
    padding: 20, borderWidth: 3, alignItems: 'center',
  },
  choiceGrid: {
    flex: 1, gap: 12,
  },
  choiceRow: {
    flex: 1, flexDirection: 'row', gap: 12,
  },
  choiceBtn: {
    flex: 1, borderRadius: 24,
    alignItems: 'center', justifyContent: 'center', gap: 4,
    shadowColor: '#000', shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 7,
  },
  choiceNum: { fontSize: 58, fontWeight: '900', color: '#fff', lineHeight: 66 },
  choiceName: { fontSize: 16, color: 'rgba(255,255,255,0.95)', fontWeight: '800' },
  tick: { fontSize: 26, color: '#fff', fontWeight: '900', position: 'absolute', top: 8, right: 12 },

  // Hear quiz
  speakBtn: {
    backgroundColor: COLORS.secondary, borderRadius: 20,
    paddingHorizontal: 40, paddingVertical: 16, alignSelf: 'center',
  },
  speakTxt: { fontSize: 20, fontWeight: '900', color: '#fff' },
  hearBtn2: {
    flex: 1, borderRadius: 24,
    alignItems: 'center', justifyContent: 'center', gap: 6,
    shadowColor: '#000', shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 7,
  },
  hearNum: { fontSize: 64, fontWeight: '900', color: '#fff', lineHeight: 72 },
  hearName: { fontSize: 17, color: 'rgba(255,255,255,0.95)', fontWeight: '800' },
});
