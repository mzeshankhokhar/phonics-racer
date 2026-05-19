import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSettingsStore, useCurriculumStore } from '../src/store';
import { getLanguagePack, getWorldLetters } from '../src/data';
import { COLORS } from '../src/constants';
import StarRating from '../src/components/ui/StarRating';
import MasteryCircle from '../src/components/ui/MasteryCircle';
import { hapticLight } from '../src/utils/audio';

export default function WorldMapScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { worldId } = useLocalSearchParams<{ worldId?: string }>();

  const lang = useSettingsStore((s) => s.primaryLanguage);
  const profileId = useSettingsStore((s) => s.activeProfileId);
  const pack = getLanguagePack(lang);
  const getProgress = useCurriculumStore((s) => s.getProgress);
  const progress = getProgress(lang, profileId);

  const world = pack.worlds.find((w) => w.id === worldId) ?? pack.worlds[0];
  const worldLetters = getWorldLetters(pack, world.id);
  const stars = progress.worldStars[world.id] ?? 0;

  function startGame() {
    hapticLight();
    router.push({
      pathname: '/game',
      params: { worldId: world.id, langCode: lang },
    });
  }

  return (
    <LinearGradient
      colors={[world.backgroundColor, COLORS.primaryDark]}
      style={[styles.container, { paddingTop: insets.top }]}
    >
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </Pressable>
        <View style={styles.worldTitle}>
          <Text style={styles.worldEmoji}>{world.emoji}</Text>
          <Text style={styles.worldName}>{world.name}</Text>
        </View>
        <View style={styles.starsBlock}>
          <StarRating stars={stars} size={24} />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Letters in this world */}
        <Text style={styles.sectionLabel}>Letters in this world:</Text>
        <View style={styles.lettersGrid}>
          {worldLetters.map((letter) => {
            const assessment = progress.letterAssessments[letter.id];
            const level = (assessment?.masteryLevel ?? 0) as 0|1|2|3|4|5;
            return (
              <View key={letter.id} style={styles.letterItem}>
                <MasteryCircle
                  char={letter.char}
                  masteryLevel={level}
                  size={54}
                  color={letter.color}
                />
                <Text style={styles.letterExample}>{letter.exampleImage}</Text>
                <Text style={styles.letterWord}>{letter.exampleWord}</Text>
                <Text style={styles.masteryLabel}>
                  {level === 5 ? '⭐ Expert' :
                   level === 4 ? '✓ Mastered' :
                   level === 3 ? '● Good' :
                   level === 2 ? '◑ Learning' :
                   level === 1 ? '· Started' : '○ New'}
                </Text>
              </View>
            );
          })}
        </View>

        {/* World progress info */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>📚 Curriculum Stage</Text>
          <Text style={styles.infoBody}>
            Master all {worldLetters.length} letters to unlock the next world!
            Letters fall from above — drive your car to catch them!
          </Text>
          <View style={styles.tipsRow}>
            <View style={styles.tip}>
              <Text style={styles.tipEmoji}>✅</Text>
              <Text style={styles.tipText}>Catch target letter</Text>
            </View>
            <View style={styles.tip}>
              <Text style={styles.tipEmoji}>❌</Text>
              <Text style={styles.tipText}>Avoid distractors</Text>
            </View>
            <View style={styles.tip}>
              <Text style={styles.tipEmoji}>⚡</Text>
              <Text style={styles.tipText}>Faster = more stars</Text>
            </View>
          </View>
        </View>

        {/* Other worlds */}
        <Text style={styles.sectionLabel}>All Worlds:</Text>
        {pack.worlds.map((w, idx) => {
          const ws = progress.worldStars[w.id] ?? 0;
          const locked = idx > 0 && (progress.worldStars[pack.worlds[idx - 1].id] ?? 0) === 0;
          const current = w.id === world.id;
          return (
            <Pressable
              key={w.id}
              onPress={() => !locked && router.setParams({ worldId: w.id })}
              style={[
                styles.worldRow,
                current && styles.worldRowActive,
                locked && styles.worldRowLocked,
              ]}
            >
              <Text style={styles.worldRowEmoji}>{locked ? '🔒' : w.emoji}</Text>
              <View style={styles.worldRowInfo}>
                <Text style={styles.worldRowName}>{w.name}</Text>
                <Text style={styles.worldRowLetters}>
                  {w.letters.length} letters
                </Text>
              </View>
              <StarRating stars={ws} size={18} />
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Bottom action bar */}
      <View style={[styles.playContainer, { paddingBottom: insets.bottom + 16 }]}>
        {/* Learn letters first */}
        <Pressable
          onPress={() => {
            hapticLight();
            router.push({ pathname: '/learn', params: { worldId: world.id, langCode: lang } });
          }}
          style={styles.learnBtn}
        >
          <Text style={styles.learnBtnTxt}>📚 {pack.primerName} — Learn Letters First</Text>
        </Pressable>

        <Pressable onPress={startGame} style={styles.playBtn}>
          <LinearGradient
            colors={['#FF8C00', '#FF6347']}
            style={styles.playGradient}
          >
            <Text style={styles.playText}>🏁 START RACE!</Text>
          </LinearGradient>
        </Pressable>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 12,
  },
  backBtn: { padding: 8 },
  backText: { fontSize: 16, color: 'rgba(255,255,255,0.85)', fontWeight: '600' },
  worldTitle: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  worldEmoji: { fontSize: 32 },
  worldName: { fontSize: 20, fontWeight: '800', color: '#FFFFFF', flex: 1 },
  starsBlock: {},
  scroll: { paddingHorizontal: 16, paddingBottom: 100 },
  sectionLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.85)',
    marginBottom: 12,
    marginTop: 4,
  },
  lettersGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  letterItem: {
    alignItems: 'center',
    width: 72,
    gap: 3,
  },
  letterExample: { fontSize: 22 },
  letterWord: { fontSize: 10, color: '#FFFFFF', fontWeight: '600', textAlign: 'center' },
  masteryLabel: { fontSize: 9, color: 'rgba(255,255,255,0.7)', textAlign: 'center' },
  infoCard: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },
  infoTitle: { fontSize: 16, fontWeight: '700', color: '#FFFFFF', marginBottom: 8 },
  infoBody: { fontSize: 13, color: 'rgba(255,255,255,0.85)', lineHeight: 20, marginBottom: 12 },
  tipsRow: { flexDirection: 'row', gap: 10 },
  tip: { flex: 1, alignItems: 'center', gap: 4 },
  tipEmoji: { fontSize: 24 },
  tipText: { fontSize: 11, color: 'rgba(255,255,255,0.85)', textAlign: 'center', fontWeight: '600' },
  worldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 14,
    padding: 12,
    marginBottom: 8,
    gap: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  worldRowActive: { borderColor: COLORS.starGold, backgroundColor: 'rgba(255,215,0,0.12)' },
  worldRowLocked: { opacity: 0.5 },
  worldRowEmoji: { fontSize: 28 },
  worldRowInfo: { flex: 1 },
  worldRowName: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
  worldRowLetters: { fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  playContainer: { position: 'absolute', bottom: 0, left: 16, right: 16, gap: 10 },
  learnBtn: {
    backgroundColor: 'rgba(255,255,255,0.18)', borderRadius: 16,
    paddingVertical: 13, alignItems: 'center',
  },
  learnBtnTxt: { fontSize: 15, fontWeight: '700', color: '#fff' },
  playBtn: { borderRadius: 18, overflow: 'hidden' },
  playGradient: { paddingVertical: 16, alignItems: 'center' },
  playText: { fontSize: 20, fontWeight: '900', color: '#FFFFFF', letterSpacing: 1 },
});
