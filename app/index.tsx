import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Animated,
  Dimensions,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSettingsStore, useCurriculumStore } from '../src/store';
import { getLanguagePack } from '../src/data';
import { COLORS, FONTS } from '../src/constants';
import StarRating from '../src/components/ui/StarRating';

const { width: W } = Dimensions.get('window');

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const lang = useSettingsStore((s) => s.primaryLanguage);
  const profile = useSettingsStore((s) =>
    s.childProfiles.find((p) => p.id === s.activeProfileId),
  );
  const getProgress = useCurriculumStore((s) => s.getProgress);
  const hydrated = useSettingsStore((s) => s.hydrated);

  const pack = getLanguagePack(lang);
  const progress = getProgress(lang, profile?.id ?? 'default');

  // Bounce animation for the car emoji
  const bounce = useRef(new Animated.Value(0)).current;
  const titleScale = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    Animated.spring(titleScale, {
      toValue: 1, friction: 4, tension: 80, useNativeDriver: true,
    }).start();

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bounce, { toValue: -12, duration: 500, useNativeDriver: true }),
        Animated.timing(bounce, { toValue: 0, duration: 500, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, []);

  const totalLetters = pack.letters.length;
  const masteredCount = Object.values(progress.letterAssessments).filter(
    (a) => a.masteryLevel >= 4,
  ).length;
  const lastWorld = pack.worlds.find((w) =>
    !progress.completedWorlds.includes(w.id),
  ) ?? pack.worlds[0];

  return (
    <LinearGradient
      colors={[COLORS.primaryDark, COLORS.primary, COLORS.primaryLight]}
      style={[styles.container, { paddingTop: insets.top }]}
    >
      <ScrollView contentContainerStyle={styles.scroll} bounces={false}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable
            onPress={() => router.push('/parent-dashboard')}
            style={styles.profileBtn}
          >
            <Text style={styles.avatar}>{profile?.avatar ?? '👦'}</Text>
            <View>
              <Text style={styles.profileName}>{profile?.name ?? 'Player 1'}</Text>
              <Text style={styles.profileSub}>
                🔥 {progress.streak} day streak
              </Text>
            </View>
          </Pressable>
          <Pressable
            onPress={() => router.push('/language-select')}
            style={styles.langBtn}
          >
            <Text style={styles.langFlag}>{pack.flag}</Text>
            <Text style={styles.langName}>{pack.nativeName}</Text>
          </Pressable>
        </View>

        {/* Title */}
        <Animated.View style={[styles.titleBlock, { transform: [{ scale: titleScale }] }]}>
          <Animated.Text style={[styles.carEmoji, { transform: [{ translateY: bounce }] }]}>
            🚗
          </Animated.Text>
          <Text style={styles.title}>Phonics Racer</Text>
          <Text style={styles.subtitle}>Learn letters while you drive! 🏁</Text>
        </Animated.View>

        {/* Progress summary card */}
        <View style={styles.progressCard}>
          <Text style={styles.cardTitle}>
            {pack.flag} {pack.name} Progress
          </Text>
          <View style={styles.progressRow}>
            <View style={styles.progressStat}>
              <Text style={styles.statNum}>{masteredCount}</Text>
              <Text style={styles.statLabel}>Mastered</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.progressStat}>
              <Text style={styles.statNum}>{totalLetters - masteredCount}</Text>
              <Text style={styles.statLabel}>Learning</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.progressStat}>
              <Text style={styles.statNum}>
                {Math.round((masteredCount / Math.max(totalLetters, 1)) * 100)}%
              </Text>
              <Text style={styles.statLabel}>Complete</Text>
            </View>
          </View>
        </View>

        {/* World cards */}
        <Text style={styles.sectionTitle}>Your Worlds</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.worldScroll}>
          {pack.worlds.map((world, idx) => {
            const stars = progress.worldStars[world.id] ?? 0;
            const locked = idx > 0 && (progress.worldStars[pack.worlds[idx - 1].id] ?? 0) === 0;
            return (
              <Pressable
                key={world.id}
                onPress={() =>
                  !locked &&
                  router.push({
                    pathname: '/world-map',
                    params: { worldId: world.id },
                  })
                }
                style={[styles.worldCard, locked && styles.worldLocked]}
              >
                <Text style={styles.worldEmoji}>{locked ? '🔒' : world.emoji}</Text>
                <Text style={styles.worldName}>{world.name}</Text>
                <StarRating stars={stars} size={16} />
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Learn buttons row */}
        <View style={styles.learnRow}>
          <Pressable
            onPress={() => router.push({ pathname: '/learn', params: { langCode: lang } })}
            style={styles.learnCard}
          >
            <Text style={styles.learnCardEmoji}>📖</Text>
            <Text style={styles.learnCardTitle}>{pack.primerName}</Text>
            <Text style={styles.learnCardSub}>{pack.letters.length} letters</Text>
          </Pressable>
          <Pressable
            onPress={() => router.push({ pathname: '/numbers', params: { langCode: lang } })}
            style={[styles.learnCard, { backgroundColor: 'rgba(45,27,105,0.6)' }]}
          >
            <Text style={styles.learnCardEmoji}>🔢</Text>
            <Text style={styles.learnCardTitle}>
              {lang === 'ur' ? 'گنتی' : lang === 'hi' ? 'गिनती' : lang === 'ar' ? 'أرقام' : 'Numbers'}
            </Text>
            <Text style={styles.learnCardSub}>1 – 20</Text>
          </Pressable>
        </View>

        {/* Play button */}
        <Pressable
          onPress={() =>
            router.push({
              pathname: '/world-map',
              params: { worldId: lastWorld.id },
            })
          }
          style={({ pressed }) => [styles.playBtn, pressed && styles.playBtnPressed]}
        >
          <LinearGradient
            colors={['#FF8C00', '#FF6347']}
            style={styles.playGradient}
          >
            <Text style={styles.playText}>▶ PLAY!</Text>
          </LinearGradient>
        </Pressable>

        <Text style={styles.footer}>
          Total play time: {Math.floor(progress.totalPlayTime / 60)}m
        </Text>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingBottom: 40 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    marginBottom: 8,
  },
  profileBtn: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: { fontSize: 36 },
  profileName: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
  profileSub: { fontSize: 12, color: 'rgba(255,255,255,0.75)' },
  langBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  langFlag: { fontSize: 20 },
  langName: { fontSize: 14, color: '#FFFFFF', fontWeight: '600' },
  titleBlock: { alignItems: 'center', marginVertical: 20 },
  carEmoji: { fontSize: 64 },
  title: {
    fontSize: 36,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.5,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  subtitle: { fontSize: 16, color: 'rgba(255,255,255,0.85)', marginTop: 6 },
  progressCard: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 20,
    padding: 16,
    marginBottom: 24,
  },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#FFFFFF', marginBottom: 12 },
  progressRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around' },
  progressStat: { alignItems: 'center' },
  statNum: { fontSize: 28, fontWeight: '900', color: COLORS.starGold },
  statLabel: { fontSize: 12, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  divider: { width: 1, height: 40, backgroundColor: 'rgba(255,255,255,0.2)' },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: '#FFFFFF', marginBottom: 12 },
  worldScroll: { marginBottom: 24, marginHorizontal: -20 },
  worldCard: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 16,
    padding: 16,
    marginLeft: 20,
    alignItems: 'center',
    minWidth: 110,
    gap: 6,
  },
  worldLocked: { opacity: 0.5 },
  worldEmoji: { fontSize: 36 },
  worldName: { fontSize: 12, color: '#FFFFFF', fontWeight: '700', textAlign: 'center' },
  playBtn: { borderRadius: 20, overflow: 'hidden', marginBottom: 16 },
  playBtnPressed: { opacity: 0.85, transform: [{ scale: 0.97 }] },
  playGradient: {
    paddingVertical: 18,
    alignItems: 'center',
    borderRadius: 20,
  },
  playText: { fontSize: 24, fontWeight: '900', color: '#FFFFFF', letterSpacing: 2 },
  learnRow: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  learnCard: {
    flex: 1, backgroundColor: 'rgba(255,255,255,0.18)', borderRadius: 18,
    padding: 16, alignItems: 'center', gap: 4,
  },
  learnCardEmoji: { fontSize: 36 },
  learnCardTitle: { fontSize: 16, fontWeight: '900', color: '#fff', textAlign: 'center' },
  learnCardSub: { fontSize: 11, color: 'rgba(255,255,255,0.7)' },
  footer: { fontSize: 12, color: 'rgba(255,255,255,0.5)', textAlign: 'center' },
});
