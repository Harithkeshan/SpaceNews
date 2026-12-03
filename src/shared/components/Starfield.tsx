import React, {useEffect, useRef} from 'react';
import {Animated, StyleSheet, View} from 'react-native';
import {colors} from '../theme';

export type Star = {
  x: number; // percent from the left
  y: number; // percent from the top
  size: number;
  opacity: number;
  twinkle: boolean;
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
  return Array.from({length: count}, (_, i) => ({
    x: Math.round(random() * 1000) / 10,
    y: Math.round(random() * 1000) / 10,
    size: 1 + Math.round(random() * 2),
    opacity: 0.25 + random() * 0.55,
    twinkle: i % 6 === 0,
  }));
}

const STARS = makeStars(48);

function TwinklingStar({star, delay}: {star: Star; delay: number}) {
  const opacity = useRef(new Animated.Value(star.opacity)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {toValue: 0.1, duration: 1400, useNativeDriver: true}),
        Animated.timing(opacity, {toValue: 1, duration: 1400, useNativeDriver: true}),
      ]),
    );
    const timer = setTimeout(() => loop.start(), delay);
    return () => {
      clearTimeout(timer);
      loop.stop();
    };
  }, [opacity, delay]);

  return <Animated.View style={[dot(star), {opacity}]} />;
}

const dot = (star: Star) => ({
  position: 'absolute' as const,
  left: `${star.x}%` as `${number}%`,
  top: `${star.y}%` as `${number}%`,
  width: star.size,
  height: star.size,
  borderRadius: star.size,
  backgroundColor: colors.textPrimary,
});

// A quiet night sky drawn behind a screen. It never blocks touches.
export function Starfield() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {STARS.map((star, i) =>
        star.twinkle ? (
          <TwinklingStar key={i} star={star} delay={i * 120} />
        ) : (
          <View key={i} style={[dot(star), {opacity: star.opacity}]} />
        ),
      )}
    </View>
  );
}
