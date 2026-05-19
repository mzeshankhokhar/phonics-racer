import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MasteryLevel } from '../../types';
import { COLORS } from '../../constants';

const LEVEL_COLORS: Record<MasteryLevel, string> = {
  0: COLORS.starEmpty,
  1: '#B0C4DE',
  2: '#87CEEB',
  3: '#3CB371',
  4: '#2ECC71',
  5: COLORS.starGold,
};

const LEVEL_LABELS: Record<MasteryLevel, string> = {
  0: '',
  1: '·',
  2: '◑',
  3: '◕',
  4: '●',
  5: '⭐',
};

interface MasteryCircleProps {
  char: string;
  masteryLevel: MasteryLevel;
  size?: number;
  color?: string;
}

export default function MasteryCircle({
  char,
  masteryLevel,
  size = 44,
  color,
}: MasteryCircleProps) {
  const bgColor = color ?? LEVEL_COLORS[masteryLevel];
  const borderColor = masteryLevel >= 4 ? COLORS.starGold : 'transparent';

  return (
    <View
      style={[
        styles.circle,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: bgColor,
          borderColor,
          borderWidth: masteryLevel >= 4 ? 2.5 : 0,
        },
      ]}
    >
      <Text
        style={[styles.char, { fontSize: size * 0.42 }]}
        adjustsFontSizeToFit
        numberOfLines={1}
      >
        {char}
      </Text>
      {masteryLevel >= 4 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {masteryLevel === 5 ? '⭐' : '✓'}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
    margin: 3,
  },
  char: {
    fontWeight: '800',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 1,
  },
  badge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    backgroundColor: COLORS.starGold,
    borderRadius: 9,
    width: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontSize: 10,
  },
});
