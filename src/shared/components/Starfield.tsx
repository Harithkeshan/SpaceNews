import React, {useEffect, useRef, useState} from 'react';
import {Animated, Easing, LayoutChangeEvent, StyleSheet, View} from 'react-native';
import {useReduceMotion} from '../hooks/useReduceMotion';
import {colors} from '../theme';

export type Star = {
  x: number; // percent from the left
  y: number; // percent from the top
  size: number;
  opacity: number;
  twinkle: boolean;
  /** 0 = far away (small, slow), 1 = close (bigger, faster). */
  depth: 0 | 1;
};

// Tiny seeded random generator, so the sky looks the same on every launch.
function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

export function makeStars(count: number, seed = 7): Star[] {
  const random = seeded(seed);
  return Array.from({length: count}, (_, i) => {
    const near = i % 3 === 0;
    return {
      x: Math.round(random() * 1000) / 10,
      y: Math.round(random() * 1000) / 10,
      size: near ? 2 + Math.round(random()) : 1 + Math.round(random()),
      opacity: 0.25 + random() * 0.55,
      twinkle: i % 6 === 0,
      depth: near ? 1 : 0,
    };
  });
}

// How long one full pass of the layer takes, in milliseconds.
export function driftDuration(height: number, pixelsPerSecond: number): number {
  return Math.round((height / pixelsPerSecond) * 1000);
}

const STARS = makeStars(48);
const FAR_STARS = STARS.filter(s => s.depth === 0);
const NEAR_STARS = STARS.filter(s => s.depth === 1);

// Far stars crawl and near stars move faster, which gives a feeling of depth.
const FAR_SPEED = 5; // pixels per second
const NEAR_SPEED = 12;

const dot = (star: Star, intensity: number) => ({
  position: 'absolute' as const,
  left: `${star.x}%` as `${number}%`,
  top: `${star.y}%` as `${number}%`,
  width: star.size,
  height: star.size,
  borderRadius: star.size,
  backgroundColor: colors.textPrimary,
  opacity: star.opacity * intensity,
});

function TwinklingStar({
  star,
  delay,
  animate,
  intensity,
}: {
  star: Star;
  delay: number;
  animate: boolean;
  intensity: number;
}) {
  const level = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!animate) {
      level.setValue(1);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(level, {toValue: 0.15, duration: 1400, useNativeDriver: true}),
        Animated.timing(level, {toValue: 1, duration: 1400, useNativeDriver: true}),
      ]),
    );
    const timer = setTimeout(() => loop.start(), delay);
    return () => {
      clearTimeout(timer);
      loop.stop();
    };
  }, [animate, level, delay]);

  // Brightness (static) multiplied by the twinkle level (animated).
  return <Animated.View style={[dot(star, intensity), {opacity: Animated.multiply(level, star.opacity * intensity)}]} />;
}

function StarSet({
  stars,
  top,
  height,
  animate,
  intensity,
}: {
  stars: Star[];
  top: number;
  height: number;
  animate: boolean;
  intensity: number;
}) {
  return (
    <View style={[styles.set, {top, height}]}>
      {stars.map((star, i) =>
        star.twinkle ? (
          <TwinklingStar key={i} star={star} delay={i * 120} animate={animate} intensity={intensity} />
        ) : (
          <View key={i} style={dot(star, intensity)} />
        ),
      )}
    </View>
  );
}

// One layer of stars that drifts upward. The stars are drawn twice, one copy
// below the other, so when the layer has moved one screen height and starts
// over, the picture is the same and the loop has no visible jump.
function DriftLayer({
  stars,
  height,
  speed,
  animate,
  intensity,
}: {
  stars: Star[];
  height: number;
  speed: number;
  animate: boolean;
  intensity: number;
}) {
  const offset = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!animate) {
      return;
    }
    const loop = Animated.loop(
      Animated.timing(offset, {
        toValue: -height,
        duration: driftDuration(height, speed),
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [animate, height, speed, offset]);

  return (
    <Animated.View
      style={[styles.layer, {height: height * 2, transform: [{translateY: offset}]}]}>
      <StarSet stars={stars} top={0} height={height} animate={animate} intensity={intensity} />
      <StarSet stars={stars} top={height} height={height} animate={animate} intensity={intensity} />
    </Animated.View>
  );
}

type Props = {
  /** Stop moving, e.g. when the screen is not the one being looked at. */
  paused?: boolean;
  /** 1 = full brightness; use less on screens with a lot of text. */
  intensity?: number;
};

// A quiet night sky drawn behind a screen. It never blocks touches, and it
// stays still when the phone's "reduce motion" setting is on.
export function Starfield({paused = false, intensity = 1}: Props) {
  const reduceMotion = useReduceMotion();
  const [height, setHeight] = useState(0);
  const animate = !paused && !reduceMotion;

  return (
    <View
      pointerEvents="none"
      style={styles.root}
      onLayout={(e: LayoutChangeEvent) => setHeight(Math.round(e.nativeEvent.layout.height))}>
      {height > 0 && (
        <>
          <DriftLayer stars={FAR_STARS} height={height} speed={FAR_SPEED} animate={animate} intensity={intensity} />
          <DriftLayer stars={NEAR_STARS} height={height} speed={NEAR_SPEED} animate={animate} intensity={intensity} />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {...StyleSheet.absoluteFill, overflow: 'hidden'},
  layer: {position: 'absolute', top: 0, left: 0, right: 0},
  set: {position: 'absolute', left: 0, right: 0},
});
