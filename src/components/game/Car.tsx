import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { CAR_WIDTH, CAR_HEIGHT } from '../../constants';

interface CarProps {
  x: number;  // center X
  y: number;  // center Y
}

export default function Car({ x, y }: CarProps) {
  return (
    <View
      style={[
        styles.car,
        {
          left: x - CAR_WIDTH / 2,
          top: y - CAR_HEIGHT / 2,
        },
      ]}
    >
      {/* Car body */}
      <View style={styles.body}>
        {/* Roof */}
        <View style={styles.roof} />
        {/* Windows */}
        <View style={styles.windowRow}>
          <View style={styles.window} />
          <View style={styles.window} />
        </View>
        {/* Headlights */}
        <View style={styles.headlightRow}>
          <View style={styles.headlight} />
          <View style={styles.headlight} />
        </View>
      </View>
      {/* Wheels */}
      <View style={styles.wheelRow}>
        <View style={styles.wheel} />
        <View style={styles.wheel} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  car: {
    position: 'absolute',
    width: CAR_WIDTH,
    height: CAR_HEIGHT,
    alignItems: 'center',
  },
  body: {
    width: CAR_WIDTH,
    height: CAR_HEIGHT - 14,
    backgroundColor: '#E74C3C',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 8,
  },
  roof: {
    width: CAR_WIDTH * 0.55,
    height: 18,
    backgroundColor: '#C0392B',
    borderRadius: 8,
  },
  windowRow: {
    flexDirection: 'row',
    gap: 6,
  },
  window: {
    width: 18,
    height: 14,
    backgroundColor: '#AEE6FF',
    borderRadius: 4,
    opacity: 0.9,
  },
  headlightRow: {
    flexDirection: 'row',
    gap: 10,
  },
  headlight: {
    width: 12,
    height: 8,
    backgroundColor: '#FFFDE7',
    borderRadius: 4,
  },
  wheelRow: {
    position: 'absolute',
    bottom: -4,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  wheel: {
    width: 14,
    height: 14,
    backgroundColor: '#2C3E50',
    borderRadius: 7,
    borderWidth: 2,
    borderColor: '#95A5A6',
  },
});
