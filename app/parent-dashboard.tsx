import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSettingsStore, useCurriculumStore } from '../src/store';
import { getLanguagePack } from '../src/data';
import { COLORS } from '../src/constants';
import { generateReport } from '../src/engine/AssessmentEngine';
import { getCurriculumSummary } from '../src/engine/CurriculumEngine';
import MasteryCircle from '../src/components/ui/MasteryCircle';
import ProgressBar from '../src/components/ui/ProgressBar';
import StarRating from '../src/components/ui/StarRating';
import { MasteryLevel } from '../src/types';

export default function ParentDashboard() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const lang = useSettingsStore((s) => s.primaryLanguage);
  const profileId = useSettingsStore((s) => s.activeProfileId);
  const profile = useSettingsStore((s) =>
    s.childProfiles.find((p) => p.id === s.activeProfileId),
  );
  const pack = getLanguagePack(lang);
  const getProgress = useCurriculumStore((s) => s.getProgress);
  const progress = getProgress(lang, profileId);

  const summary = useMemo(() => getCurriculumSummary(pack, progress), [pack, progress]);
  const report = useMemo(
    () => generateReport(progress, pack.letters.map((l) => l.id)),
    [progress, pack],
  );

  const recentSessions = progress.sessions.slice(0, 7);
  const avgAccuracy =
    recentSessions.length > 0
      ? Math.round(recentSessions.reduce((s, sess) => s + sess.accuracy, 0) / recentSessions.length)
      : 0;

  function formatDuration(seconds: number) {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    if (h > 0) return `${h}h ${m}m`;
    return `${m}m`;
  }

  return (
    <LinearGradient
      colors={[COLORS.primaryDark, '#1A0A2E']}
      style={[styles.container, { paddingTop: insets.top }]}
    >
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </Pressable>
        <Text style={styles.title}>📊 Progress Report</Text>
        <Text style={styles.subtitle}>
          {profile?.avatar} {profile?.name} · {pack.flag} {pack.name}
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Quick stats */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statEmoji}>🔥</Text>
            <Text style={styles.statBig}>{progress.streak}</Text>
            <Text style={styles.statSub}>Day Streak</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statEmoji}>⭐</Text>
            <Text style={styles.statBig}>{summary.mastered}</Text>
            <Text style={styles.statSub}>Letters Mastered</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statEmoji}>🎯</Text>
            <Text style={styles.statBig}>{avgAccuracy}%</Text>
            <Text style={styles.statSub}>This Week</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statEmoji}>⏱️</Text>
            <Text style={styles.statBig}>{formatDuration(progress.totalPlayTime)}</Text>
            <Text style={styles.statSub}>Total Play</Text>
          </View>
        </View>

        {/* Curriculum coverage */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>📚 Curriculum Coverage</Text>
          <ProgressBar
            value={summary.coveragePct}
            label="Letters Mastered"
            color={COLORS.success}
          />
          <View style={styles.coverageRow}>
            <View style={styles.coverageStat}>
              <View style={[styles.dot, { backgroundColor: COLORS.starEmpty }]} />
              <Text style={styles.coverageLabel}>New: {summary.totalLetters - summary.introduced}</Text>
            </View>
            <View style={styles.coverageStat}>
              <View style={[styles.dot, { backgroundColor: '#87CEEB' }]} />
              <Text style={styles.coverageLabel}>Learning: {summary.developing}</Text>
            </View>
            <View style={styles.coverageStat}>
              <View style={[styles.dot, { backgroundColor: COLORS.success }]} />
              <Text style={styles.coverageLabel}>Mastered: {summary.mastered}</Text>
            </View>
          </View>
          {report.estimatedWeeksLeft > 0 && (
            <Text style={styles.estimate}>
              📅 Estimated completion: ~{report.estimatedWeeksLeft} weeks at current pace
            </Text>
          )}
        </View>

        {/* Letter mastery grid */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🔤 Letter Mastery</Text>
          <View style={styles.masteryGrid}>
            {pack.letters.map((letter) => {
              const a = progress.letterAssessments[letter.id];
              const level = (a?.masteryLevel ?? 0) as MasteryLevel;
              return (
                <MasteryCircle
                  key={letter.id}
                  char={letter.char}
                  masteryLevel={level}
                  size={42}
                  color={letter.color}
                />
              );
            })}
          </View>
          <View style={styles.legendRow}>
            {([0,1,2,3,4,5] as MasteryLevel[]).map((level) => (
              <View key={level} style={styles.legendItem}>
                <MasteryCircle char="" masteryLevel={level} size={20} />
                <Text style={styles.legendLabel}>
                  {level === 0 ? 'New' :
                   level === 1 ? 'Started' :
                   level === 2 ? 'Dev.' :
                   level === 3 ? 'Good' :
                   level === 4 ? 'Master' : 'Expert'}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Strengths & Weaknesses */}
        {(report.strengths.length > 0 || report.weaknesses.length > 0) && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>🔍 Analysis</Text>
            {report.strengths.length > 0 && (
              <View style={styles.analysisSection}>
                <Text style={styles.analysisLabel}>💪 Strengths</Text>
                <View style={styles.analysisLetters}>
                  {report.strengths.map((id) => {
                    const l = pack.letters.find((x) => x.id === id);
                    return l ? (
                      <View key={id} style={[styles.analysisBadge, { backgroundColor: COLORS.success + '33' }]}>
                        <Text style={[styles.analysisBadgeText, { color: COLORS.success }]}>
                          {l.char} {l.exampleImage}
                        </Text>
                      </View>
                    ) : null;
                  })}
                </View>
              </View>
            )}
            {report.weaknesses.length > 0 && (
              <View style={styles.analysisSection}>
                <Text style={styles.analysisLabel}>🔄 Needs Practice</Text>
                <View style={styles.analysisLetters}>
                  {report.weaknesses.map((id) => {
                    const l = pack.letters.find((x) => x.id === id);
                    return l ? (
                      <View key={id} style={[styles.analysisBadge, { backgroundColor: COLORS.warning + '33' }]}>
                        <Text style={[styles.analysisBadgeText, { color: COLORS.warning }]}>
                          {l.char} {l.exampleImage}
                        </Text>
                      </View>
                    ) : null;
                  })}
                </View>
              </View>
            )}
          </View>
        )}

        {/* Recommendations */}
        {report.recommendations.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>💡 Recommendations</Text>
            {report.recommendations.map((rec, i) => (
              <View key={i} style={styles.recRow}>
                <Text style={styles.recDot}>•</Text>
                <Text style={styles.recText}>{rec}</Text>
              </View>
            ))}
          </View>
        )}

        {/* World progress */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🗺 World Progress</Text>
          {pack.worlds.map((world, idx) => {
            const stars = progress.worldStars[world.id] ?? 0;
            const locked = idx > 0 && (progress.worldStars[pack.worlds[idx - 1].id] ?? 0) === 0;
            return (
              <View key={world.id} style={styles.worldRow}>
                <Text style={styles.worldEmoji}>{locked ? '🔒' : world.emoji}</Text>
                <View style={styles.worldInfo}>
                  <Text style={styles.worldName}>{world.name}</Text>
                  <Text style={styles.worldLetters}>{world.letters.length} letters</Text>
                </View>
                <StarRating stars={stars} size={18} />
              </View>
            );
          })}
        </View>

        {/* Recent sessions */}
        {recentSessions.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>📅 Recent Sessions</Text>
            {recentSessions.map((sess) => {
              const d = new Date(sess.date);
              const dateStr = d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
              return (
                <View key={sess.id} style={styles.sessionRow}>
                  <Text style={styles.sessionDate}>{dateStr}</Text>
                  <View style={styles.sessionMeta}>
                    <Text style={styles.sessionStat}>🎯 {sess.accuracy}%</Text>
                    <Text style={styles.sessionStat}>⏱ {Math.floor(sess.duration / 60)}m</Text>
                    <StarRating stars={sess.starsEarned} size={14} />
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* Weekly improvement */}
        {report.weeklyImprovment !== 0 && (
          <View style={[styles.card, styles.improvementCard]}>
            <Text style={styles.improvementText}>
              {report.weeklyImprovment > 0
                ? `📈 +${report.weeklyImprovment}% improvement this week!`
                : `📉 ${report.weeklyImprovment}% from last week — keep practicing!`}
            </Text>
          </View>
        )}
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  backBtn: { paddingVertical: 8 },
  backText: { fontSize: 16, color: 'rgba(255,255,255,0.8)', fontWeight: '600' },
  title: { fontSize: 26, fontWeight: '900', color: '#FFFFFF', marginTop: 4 },
  subtitle: { fontSize: 14, color: 'rgba(255,255,255,0.7)', marginTop: 4 },
  scroll: { paddingHorizontal: 16, paddingBottom: 40 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 14 },
  statCard: {
    flex: 1,
    minWidth: '44%',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    gap: 4,
  },
  statEmoji: { fontSize: 28 },
  statBig: { fontSize: 24, fontWeight: '900', color: '#FFFFFF' },
  statSub: { fontSize: 11, color: 'rgba(255,255,255,0.7)', textAlign: 'center' },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 16,
    marginBottom: 14,
  },
  cardTitle: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 12 },
  coverageRow: { flexDirection: 'row', gap: 12, marginTop: 10 },
  coverageStat: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  coverageLabel: { fontSize: 12, color: COLORS.textSecondary },
  estimate: { fontSize: 12, color: COLORS.textMuted, marginTop: 8, fontStyle: 'italic' },
  masteryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 0, marginBottom: 12 },
  legendRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  legendLabel: { fontSize: 10, color: COLORS.textSecondary },
  analysisSection: { marginBottom: 10 },
  analysisLabel: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 6 },
  analysisLetters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  analysisBadge: {
    paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: 12,
  },
  analysisBadgeText: { fontSize: 16, fontWeight: '700' },
  recRow: { flexDirection: 'row', gap: 8, marginBottom: 6, alignItems: 'flex-start' },
  recDot: { fontSize: 14, color: COLORS.primary, fontWeight: '800', marginTop: 1 },
  recText: { flex: 1, fontSize: 14, color: COLORS.textPrimary, lineHeight: 20 },
  worldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  worldEmoji: { fontSize: 26 },
  worldInfo: { flex: 1 },
  worldName: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  worldLetters: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  sessionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 12,
  },
  sessionDate: { fontSize: 13, color: COLORS.textSecondary, flex: 1 },
  sessionMeta: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  sessionStat: { fontSize: 13, color: COLORS.textPrimary, fontWeight: '600' },
  improvementCard: { backgroundColor: COLORS.primary + '22', borderWidth: 1, borderColor: COLORS.primary },
  improvementText: { fontSize: 15, fontWeight: '700', color: COLORS.primary, textAlign: 'center' },
});
