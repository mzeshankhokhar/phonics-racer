import React, { useEffect, useRef, useCallback } from 'react';
import { View, Text, Animated, Easing, StyleSheet } from 'react-native';
import { LETTER_SIZE, SCREEN_HEIGHT, COLORS } from '../../constants';

export interface FallingLetterHandle {
  getCurrentY: () => number;
  stop: () => void;
}

interface FallingLetterProps {
  id: string;
  char: string;
  x: number;
  color: string;
  isTarget: boolean;
  fallDurationMs: number;
  onReachBottom: (id: string) => void;
  onRef: (id: string, handle: FallingLetterHandle) => void;
}

const FallingLetter = React.memo(function FallingLetter({
  id,
  char,
  x,
  color,
  isTarget,
  fallDurationMs,
  onReachBottom,
  onRef,
}: FallingLetterProps) {
  const animY = useRef(new Animated.Value(-LETTER_SIZE)).current;
  const currentY = useRef(-LETTER_SIZE);
  const scaleAnim = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    const listener = animY.addListener(({ value }) => {
      currentY.current = value;
    });

    // Pop-in animation
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 5,
      tension: 200,
      useNativeDriver: true,
    }).start();

    // Fall animation
    const fall = Animated.timing(animY, {
      toValue: SCREEN_HEIGHT + LETTER_SIZE,
      duration: fallDurationMs,
      easing: Easing.linear,
      useNativeDriver: true,
    });

    fall.start(({ finished }) => {
      if (finished) onReachBottom(id);
    });

    onRef(id, {
      getCurrentY: () => currentY.current,
      stop: () => {
        animY.stopAnimation();
        fall.stop?.();
      },
    });

    return () => {
      animY.removeListener(listener);
      animY.stopAnimation();
    };
  }, []);

  return (
    <Animated.View
      style={[
        styles.container,
        {
          left: x - LETTER_SIZE / 2,
          transform: [{ translateY: animY }, { scale: scaleAnim }],
          borderColor: isTarget ? '#FFD700' : 'transparent',
          borderWidth: isTarget ? 3 : 0,
        },
        { backgroundColor: color },
      ]}
    >
      <Text style={styles.char} adjustsFontSizeToFit numberOfLines={1}>
        {char}
      </Text>
      {isTarget && <View style={styles.targetGlow} />}
    </Animated.View>
  );
});

export default FallingLetter;

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    width: LETTER_SIZE,
    height: LETTER_SIZE,
    borderRadius: LETTER_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 6,
  },
  char: {
    fontSize: 28,
    fontWeight: '900',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0,0,0,0.25)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  targetGlow: {
    position: 'absolute',
    top: -6,
    left: -6,
    right: -6,
    bottom: -6,
    borderRadius: (LETTER_SIZE + 12) / 2,
    borderWidth: 2,
    borderColor: 'rgba(255,215,0,0.5)',
  },
});
