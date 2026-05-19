import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../../constants';

interface StarRatingProps {
  stars: number;   // 0-3
  maxStars?: number;
  size?: number;
}

export default function StarRating({ stars, maxStars = 3, size = 24 }: StarRatingProps) {
  return (
    <View style={styles.row}>
      {Array.from({ length: maxStars }, (_, i) => (
        <Text key={i} style={{ fontSize: size, color: i < stars ? COLORS.starGold : COLORS.starEmpty }}>
          ★
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 2 },
});
