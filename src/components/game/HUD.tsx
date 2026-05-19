import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, FONTS } from '../../constants';
import { LetterData } from '../../types';

interface HUDProps {
  score: number;
  lives: number;
  maxLives: number;
  targetLetter: LetterData | null;
  streak: number;
  isRTL?: boolean;
  onPause: () => void;
}

export default function HUD({
  score,
  lives,
  maxLives,
  targetLetter,
  streak,
  isRTL = false,
  onPause,
}: HUDProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top + 4 }]}>
      {/* Top row: lives | pause | score */}
      <View style={[styles.topRow, isRTL && styles.rowReverse]}>
        {/* Lives */}
        <View style={[styles.livesRow, isRTL && styles.rowReverse]}>
          {Array.from({ length: maxLives }, (_, i) => (
            <Text key={i} style={styles.heart}>
              {i < lives ? '❤️' : '🖤'}
            </Text>
          ))}
        </View>

        {/* Pause button */}
        <Pressable onPress={onPause} style={styles.pauseBtn} hitSlop={12}>
          <Text style={styles.pauseIcon}>⏸</Text>
        </Pressable>

        {/* Score */}
        <View style={styles.scoreBox}>
          <Text style={styles.scoreLabel}>⭐</Text>
          <Text style={styles.scoreValue}>{score}</Text>
        </View>
      </View>

      {/* Target letter card */}
      {targetLetter && (
        <View style={styles.targetCard}>
          <Text style={styles.catchText}>
            {isRTL ? `پکڑو!` : 'Catch'}
          </Text>
          <View style={[styles.targetBubble, { backgroundColor: targetLetter.color }]}>
            <Text style={styles.targetChar}>{targetLetter.char}</Text>
          </View>
          <Text style={styles.targetExample}>
            {targetLetter.exampleImage} {targetLetter.exampleWord}
          </Text>
        </View>
      )}

      {/* Streak indicator */}
      {streak >= 3 && (
        <View style={styles.streakBadge}>
          <Text style={styles.streakText}>🔥 ×{streak}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 20,
    paddingHorizontal: 12,
    paddingBottom: 6,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowReverse: {
    flexDirection: 'row-reverse',
  },
  livesRow: {
    flexDirection: 'row',
    gap: 2,
  },
  heart: {
    fontSize: 20,
  },
  pauseBtn: {
    padding: 6,
  },
  pauseIcon: {
    fontSize: 22,
    color: '#FFFFFF',
  },
  scoreBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  scoreLabel: {
    fontSize: 16,
  },
  scoreValue: {
    fontSize: FONTS.hudScore,
    fontWeight: '800',
    color: '#FFD700',
  },
  targetCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 6,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 16,
    paddingVertical: 6,
    paddingHorizontal: 14,
  },
  catchText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.85)',
    fontWeight: '600',
  },
  targetBubble: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2.5,
    borderColor: '#FFD700',
  },
  targetChar: {
    fontSize: 22,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  targetExample: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '600',
  },
  streakBadge: {
    alignSelf: 'center',
    backgroundColor: '#FF6B35',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 3,
    marginTop: 4,
  },
  streakText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
