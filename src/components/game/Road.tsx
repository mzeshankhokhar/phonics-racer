import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, Dimensions } from 'react-native';
import { COLORS } from '../../constants';

const { width: W, height: H } = Dimensions.get('window');

const DASH_HEIGHT = 40;
const DASH_GAP = 30;
const DASH_TOTAL = DASH_HEIGHT + DASH_GAP;
const LANE_COUNT = 4;
const LANE_W = W / LANE_COUNT;

interface RoadProps {
  speed: number;   // scroll duration per tile in ms
  running: boolean;
  worldBgColor?: string;
  worldRoadColor?: string;
}

export default function Road({
  speed,
  running,
  worldBgColor = COLORS.sky,
  worldRoadColor = COLORS.road,
}: RoadProps) {
  const scrollY = useRef(new Animated.Value(0)).current;
  const animRef = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    if (!running) {
      animRef.current?.stop();
      return;
    }

    const loop = Animated.loop(
      Animated.timing(scrollY, {
        toValue: DASH_TOTAL,
        duration: speed,
        useNativeDriver: true,
      }),
    );
    animRef.current = loop;
    loop.start();

    return () => loop.stop();
  }, [running, speed]);

  // Build enough dashes to fill screen + 1 extra for seamless loop
  const dashCount = Math.ceil(H / DASH_TOTAL) + 2;

  return (
    <View style={[styles.container, { backgroundColor: worldBgColor }]}>
      {/* Road surface */}
      <View style={[styles.road, { backgroundColor: worldRoadColor }]}>
        {/* Lane dividers */}
        {Array.from({ length: LANE_COUNT - 1 }, (_, i) => (
          <View
            key={i}
            style={[styles.laneDivider, { left: LANE_W * (i + 1) - 1 }]}
          />
        ))}

        {/* Scrolling lane dashes */}
        {Array.from({ length: LANE_COUNT - 1 }, (_, lane) => (
          <Animated.View
            key={`dashes_${lane}`}
            style={[
              styles.dashColumn,
              {
                left: LANE_W * (lane + 1) - 2,
                transform: [{ translateY: scrollY }],
              },
            ]}
          >
            {Array.from({ length: dashCount }, (__, i) => (
              <View
                key={i}
                style={[styles.dash, { marginTop: i === 0 ? -DASH_TOTAL : DASH_GAP }]}
              />
            ))}
          </Animated.View>
        ))}

        {/* Road shoulders */}
        <View style={[styles.shoulder, styles.shoulderLeft]} />
        <View style={[styles.shoulder, styles.shoulderRight]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
  },
  road: {
    position: 'absolute',
    left: W * 0.08,
    right: W * 0.08,
    top: 0,
    bottom: 0,
  },
  laneDivider: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 2,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  dashColumn: {
    position: 'absolute',
    top: -DASH_TOTAL,
    width: 4,
    alignItems: 'center',
  },
  dash: {
    width: 4,
    height: DASH_HEIGHT,
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderRadius: 2,
  },
  shoulder: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 6,
    backgroundColor: '#F4C430',
  },
  shoulderLeft: { left: 0 },
  shoulderRight: { right: 0 },
});
