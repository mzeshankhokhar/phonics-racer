import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, Pressable, ScrollView,
  Animated, Dimensions, Modal,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSettingsStore } from '../src/store';
import { getLanguagePack, getWorldLetters } from '../src/data';
import { COLORS } from '../src/constants';
import { LetterData } from '../src/types';
import { speakLetter, hapticSuccess, hapticError, hapticLight } from '../src/utils/audio';
import { speakCorrect, speakWrong } from '../src/utils/phrases';
import { LanguageCode } from '../src/types';

const { width: W } = Dimensions.get('window');

// ─── Animated card change ─────────────────────────────────────────────────────
function useCardAnim() {
  const scale = useRef(new Animated.Value(1)).current;

  function pop() {
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.92, duration: 80, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, friction: 4, tension: 200, useNativeDriver: true }),
    ]).start();
  }

  return { scale, pop };
}

// ─── Quiz helpers ─────────────────────────────────────────────────────────────
interface QuizRound { target: LetterData; choices: LetterData[] }

function buildRound(letters: LetterData[]): QuizRound | null {
  if (letters.length < 2) return null;
  const target = letters[Math.floor(Math.random() * letters.length)];
  const distractors = letters
    .filter((l) => l.id !== target.id)
    .sort(() => Math.random() - 0.5)
    .slice(0, Math.min(3, letters.length - 1));
  return { target, choices: [target, ...distractors].sort(() => Math.random() - 0.5) };
}

// ─── Letter tile (grid) ───────────────────────────────────────────────────────
function LetterTile({ letter, onPress }: { letter: LetterData; onPress: (l: LetterData) => void }) {
  const scale = useRef(new Animated.Value(1)).current;

  function press() {
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.88, duration: 80, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, friction: 4, useNativeDriver: true }),
    ]).start();
    hapticLight();
    onPress(letter);
  }

  return (
    <Pressable onPress={press}>
      <Animated.View style={[styles.tile, { backgroundColor: letter.color, transform: [{ scale }] }]}>
        <Text style={styles.tileChar}>{letter.char}</Text>
        <Text style={styles.tileEmoji}>{letter.exampleImage}</Text>
        <Text style={styles.tileWord} numberOfLines={1}>{letter.exampleWord}</Text>
      </Animated.View>
    </Pressable>
  );
}

// ─── Card content ─────────────────────────────────────────────────────────────
function CardContent({ letter, lang }: { letter: LetterData; lang: string }) {
  return (
    <>
      <Text style={styles.cardChar}>{letter.char}</Text>
      <Text style={styles.cardEmoji}>{letter.exampleImage}</Text>
      <Text style={styles.cardName}>{letter.letterName}</Text>
      <Text style={styles.cardWord}>{letter.exampleWord}</Text>
      {letter.phonetic ? <Text style={styles.cardPhonetic}>/{letter.phonetic}/</Text> : null}
      <Pressable
        onPress={() => { hapticLight(); speakLetter(letter.letterName, letter.exampleWord, lang as any); }}
        style={styles.hearBtn}
      >
        <Text style={styles.hearBtnTxt}>🔊 Hear it!</Text>
      </Pressable>
    </>
  );
}

// ─── Tappable card navigator ──────────────────────────────────────────────────
// Tap left half → previous  |  Tap right half → next
function TappableCard({
  letters, idx, setIdx, lang, cardStyle,
}: {
  letters: LetterData[];
  idx: number;
  setIdx: (i: number) => void;
  lang: string;
  cardStyle?: object;
}) {
  const current = letters[idx];
  const { scale, pop } = useCardAnim();

  function go(dir: 1 | -1) {
    const next = idx + dir;
    if (next < 0 || next >= letters.length) return;
    pop();
    hapticLight();
    setIdx(next);
  }

  return (
    <Animated.View style={[styles.flashCard, { backgroundColor: current.color, transform: [{ scale }] }, cardStyle]}>
      <CardContent letter={current} lang={lang} />

      {/* Tap zones — invisible, cover left and right halves */}
      <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
        <View style={styles.tapZones} pointerEvents="box-none">
          <Pressable
            style={styles.tapZoneLeft}
            onPress={() => go(-1)}
            hitSlop={0}
          >
            {idx > 0 && <Text style={styles.tapArrow}>‹</Text>}
          </Pressable>
          <Pressable
            style={styles.tapZoneRight}
            onPress={() => go(1)}
            hitSlop={0}
          >
            {idx < letters.length - 1 && <Text style={styles.tapArrow}>›</Text>}
          </Pressable>
        </View>
      </View>
    </Animated.View>
  );
}

// ─── Letter detail modal (grid tap) ──────────────────────────────────────────
function LetterModal({
  letter, letters, lang, onClose,
}: { letter: LetterData; letters: LetterData[]; lang: string; onClose: () => void }) {
  const [idx, setIdx] = useState(letters.findIndex((l) => l.id === letter.id));

  useEffect(() => {
    const l = letters[idx];
    speakLetter(l.letterName, l.exampleWord, lang as any);
  }, [idx]);

  return (
    <Modal transparent animationType="fade" visible onRequestClose={onClose}>
      <View style={styles.modalBg}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />

        <View style={styles.modalWrapper}>
          <TappableCard letters={letters} idx={idx} setIdx={setIdx} lang={lang} />

          <View style={styles.modalBottom}>
            <Text style={styles.tapHint}>tap left ‹  ›  right to browse</Text>
            <Text style={styles.cardCounter}>{idx + 1} / {letters.length}</Text>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeBtnTxt}>Close</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

// ─── Flashcard mode ───────────────────────────────────────────────────────────
function FlashcardMode({ letters, lang }: { letters: LetterData[]; lang: string }) {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const l = letters[idx];
    const t = setTimeout(() => speakLetter(l.letterName, l.exampleWord, lang as any), 500);
    return () => clearTimeout(t);
  }, [idx]);

  return (
    <View style={styles.flashWrap}>
      {/* Progress dots */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dots}>
        {letters.map((_, i) => (
          <View key={i} style={[styles.dot, i === idx && styles.dotActive]} />
        ))}
      </ScrollView>

      <TappableCard letters={letters} idx={idx} setIdx={setIdx} lang={lang} />

      <Text style={styles.tapHint}>tap left ‹  ›  right to change letter</Text>
      <Text style={styles.cardCounter}>{idx + 1} / {letters.length}</Text>
    </View>
  );
}

// ─── Quiz mode ────────────────────────────────────────────────────────────────
function QuizMode({ letters, lang }: { letters: LetterData[]; lang: string }) {
  const [round, setRound] = useState<QuizRound | null>(() => buildRound(letters));
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    if (!round) return;
    const t = setTimeout(() => speakLetter(round.target.letterName, round.target.exampleWord, lang as any), 400);
    return () => clearTimeout(t);
  }, [round]);

  function pick(letter: LetterData) {
    if (selected || !round) return;
    setSelected(letter.id);
    setTotal((t) => t + 1);
    const correct = letter.id === round.target.id;
    if (correct) {
      hapticSuccess(); setScore((s) => s + 1);
      setTimeout(() => speakCorrect(lang as LanguageCode), 600);
    } else {
      hapticError();
      setTimeout(() => speakWrong(lang as LanguageCode), 400);
    }
    setTimeout(() => { setSelected(null); setRound(buildRound(letters)); }, correct ? 1800 : 3200);
  }

  if (!round) return null;

  return (
    <View style={styles.quizWrap}>
      <View style={styles.quizScore}>
        <Text style={styles.quizScoreTxt}>⭐ {score} / {total}</Text>
      </View>
      <Text style={styles.quizInstruct}>Tap the letter you hear!</Text>
      <Pressable
        onPress={() => { hapticLight(); speakLetter(round.target.letterName, round.target.exampleWord, lang as any); }}
        style={styles.quizHearBtn}
      >
        <Text style={styles.quizHearTxt}>🔊 Play Sound</Text>
      </Pressable>
      <View style={styles.quizGrid}>
        {round.choices.map((letter) => {
          const isSelected = selected === letter.id;
          const isCorrect = letter.id === round.target.id;
          let bg = letter.color;
          if (selected) bg = isCorrect ? COLORS.success : isSelected ? COLORS.danger : letter.color;
          return (
            <Pressable key={letter.id} onPress={() => pick(letter)}>
              <View style={[styles.quizChoice, { backgroundColor: bg }]}>
                <Text style={styles.quizChar}>{letter.char}</Text>
                <Text style={styles.quizEmoji}>{letter.exampleImage}</Text>
                {selected && isCorrect && <Text style={styles.quizCheck}>✓</Text>}
              </View>
            </Pressable>
          );
        })}
      </View>
      <Text style={styles.quizHint}>{round.target.letterName} — {round.target.exampleWord}</Text>
    </View>
  );
}

// ─── Main screen ──────────────────────────────────────────────────────────────
export default function LearnScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { langCode, worldId } = useLocalSearchParams<{ langCode?: string; worldId?: string }>();

  const storeLang = useSettingsStore((s) => s.primaryLanguage);
  const lang = (langCode ?? storeLang) as string;
  const pack = getLanguagePack(lang);
  const letters = worldId ? getWorldLetters(pack, worldId) : pack.letters;
  const world = worldId ? pack.worlds.find((w) => w.id === worldId) : null;

  type Mode = 'grid' | 'flashcard' | 'quiz';
  const [mode, setMode] = useState<Mode>('grid');
  const [detailLetter, setDetailLetter] = useState<LetterData | null>(null);

  const MODES: { key: Mode; label: string; emoji: string }[] = [
    { key: 'grid',      label: pack.primerName, emoji: '📚' },
    { key: 'flashcard', label: 'Flashcard',     emoji: '🃏' },
    { key: 'quiz',      label: 'Quiz',          emoji: '🎯' },
  ];

  return (
    <LinearGradient colors={[COLORS.primaryDark, COLORS.primary]} style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={8}>
          <Text style={styles.backTxt}>← Back</Text>
        </Pressable>
        <View style={styles.headerCenter}>
          <Text style={styles.headerFlag}>{pack.flag}</Text>
          <View>
            <Text style={styles.headerTitle}>{pack.primerName}</Text>
            {world && <Text style={styles.headerSub}>{world.emoji} {world.name}</Text>}
          </View>
        </View>
        <Text style={styles.headerCount}>{letters.length} letters</Text>
      </View>

      {/* Mode tabs */}
      <View style={styles.tabs}>
        {MODES.map((m) => (
          <Pressable
            key={m.key}
            onPress={() => { hapticLight(); setMode(m.key); }}
            style={[styles.tab, mode === m.key && styles.tabActive]}
          >
            <Text style={styles.tabEmoji}>{m.emoji}</Text>
            <Text style={[styles.tabLabel, mode === m.key && styles.tabLabelActive]}>{m.label}</Text>
          </Pressable>
        ))}
      </View>

      {/* Content */}
      {mode === 'grid' && (
        <ScrollView contentContainerStyle={styles.grid}>
          {letters.map((letter) => (
            <LetterTile key={letter.id} letter={letter} onPress={setDetailLetter} />
          ))}
          <View style={{ height: worldId ? 100 : 20 }} />
        </ScrollView>
      )}
      {mode === 'flashcard' && <FlashcardMode letters={letters} lang={lang} />}
      {mode === 'quiz'      && <QuizMode      letters={letters} lang={lang} />}

      {detailLetter && (
        <LetterModal
          letter={detailLetter}
          letters={letters}
          lang={lang}
          onClose={() => setDetailLetter(null)}
        />
      )}

      {worldId && (
        <View style={[styles.raceBar, { paddingBottom: insets.bottom + 8 }]}>
          <Pressable
            onPress={() => router.push({ pathname: '/game', params: { worldId, langCode: lang } })}
            style={styles.raceBtn}
          >
            <LinearGradient colors={['#FF8C00', '#FF6347']} style={styles.raceBtnGrad}>
              <Text style={styles.raceBtnTxt}>🏁  I'm Ready — Start Race!</Text>
            </LinearGradient>
          </Pressable>
        </View>
      )}
    </LinearGradient>
  );
}

const TILE = (W - 48) / 4;

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 10, gap: 10 },
  backBtn: { padding: 8 },
  backTxt: { fontSize: 16, color: 'rgba(255,255,255,0.85)', fontWeight: '600' },
  headerCenter: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  headerFlag: { fontSize: 32 },
  headerTitle: { fontSize: 20, fontWeight: '900', color: '#fff' },
  headerSub: { fontSize: 13, color: 'rgba(255,255,255,0.75)' },
  headerCount: { fontSize: 13, color: 'rgba(255,255,255,0.6)', fontWeight: '600' },

  tabs: {
    flexDirection: 'row', marginHorizontal: 16, marginBottom: 10,
    backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 14, padding: 4, gap: 4,
  },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 10, gap: 2 },
  tabActive: { backgroundColor: '#fff' },
  tabEmoji: { fontSize: 18 },
  tabLabel: { fontSize: 11, fontWeight: '700', color: 'rgba(255,255,255,0.8)' },
  tabLabelActive: { color: COLORS.primary },

  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 12, gap: 8 },
  tile: {
    width: TILE, height: TILE + 16, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center', gap: 2,
    shadowColor: '#000', shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25, shadowRadius: 5, elevation: 5,
  },
  tileChar: { fontSize: 30, fontWeight: '900', color: '#fff' },
  tileEmoji: { fontSize: 18 },
  tileWord: { fontSize: 9, color: 'rgba(255,255,255,0.9)', fontWeight: '700', width: TILE - 8, textAlign: 'center' },

  cardChar: { fontSize: 100, fontWeight: '900', color: '#fff', lineHeight: 110 },
  cardEmoji: { fontSize: 56 },
  cardName: { fontSize: 28, fontWeight: '800', color: '#fff' },
  cardWord: { fontSize: 22, color: 'rgba(255,255,255,0.9)', fontWeight: '600' },
  cardPhonetic: { fontSize: 16, color: 'rgba(255,255,255,0.7)', fontStyle: 'italic' },
  hearBtn: {
    backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: 14,
    paddingHorizontal: 24, paddingVertical: 10, marginTop: 6,
  },
  hearBtnTxt: { fontSize: 16, color: '#fff', fontWeight: '800' },

  tapZones: { flexDirection: 'row', flex: 1 },
  tapZoneLeft: { flex: 1, justifyContent: 'center', alignItems: 'flex-start', paddingLeft: 12 },
  tapZoneRight: { flex: 1, justifyContent: 'center', alignItems: 'flex-end', paddingRight: 12 },
  tapArrow: { fontSize: 48, color: 'rgba(255,255,255,0.35)', fontWeight: '300' },

  tapHint: { fontSize: 13, color: 'rgba(255,255,255,0.5)', marginTop: 8 },
  cardCounter: { fontSize: 14, color: 'rgba(255,255,255,0.7)', fontWeight: '600' },

  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalWrapper: { width: '100%', gap: 12 },
  flashCard: {
    width: '100%', borderRadius: 28, padding: 28,
    alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 380,
    shadowColor: '#000', shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3, shadowRadius: 10, elevation: 8,
  },
  modalBottom: { alignItems: 'center', gap: 6 },
  closeBtn: {
    backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 12,
    paddingHorizontal: 32, paddingVertical: 10,
  },
  closeBtnTxt: { color: '#fff', fontWeight: '700', fontSize: 15 },

  flashWrap: { flex: 1, alignItems: 'center', paddingHorizontal: 20, paddingBottom: 16, gap: 8 },
  dots: { flexDirection: 'row', gap: 5, paddingHorizontal: 4, paddingVertical: 4 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.3)' },
  dotActive: { backgroundColor: COLORS.starGold, width: 22, borderRadius: 4 },

  quizWrap: { flex: 1, alignItems: 'center', paddingHorizontal: 16, gap: 12 },
  quizScore: { backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 14, paddingHorizontal: 24, paddingVertical: 8 },
  quizScoreTxt: { fontSize: 18, fontWeight: '800', color: COLORS.starGold },
  quizInstruct: { fontSize: 16, color: 'rgba(255,255,255,0.9)', fontWeight: '600' },
  quizHearBtn: { backgroundColor: COLORS.secondary, borderRadius: 18, paddingHorizontal: 32, paddingVertical: 14 },
  quizHearTxt: { fontSize: 18, fontWeight: '800', color: '#fff' },
  quizGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center' },
  quizChoice: {
    width: (W - 56) / 2, aspectRatio: 1, borderRadius: 24,
    alignItems: 'center', justifyContent: 'center', gap: 4,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25, shadowRadius: 6, elevation: 6,
  },
  quizChar: { fontSize: 52, fontWeight: '900', color: '#fff' },
  quizEmoji: { fontSize: 28 },
  quizCheck: { fontSize: 24, color: '#fff', fontWeight: '900' },
  quizHint: { fontSize: 13, color: 'rgba(255,255,255,0.65)', textAlign: 'center' },

  raceBar: { paddingHorizontal: 16, paddingTop: 8, backgroundColor: 'rgba(0,0,0,0.2)' },
  raceBtn: { borderRadius: 18, overflow: 'hidden' },
  raceBtnGrad: { paddingVertical: 16, alignItems: 'center' },
  raceBtnTxt: { fontSize: 18, fontWeight: '900', color: '#fff' },
});
