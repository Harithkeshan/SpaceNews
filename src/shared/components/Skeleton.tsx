import React, {useEffect, useRef} from 'react';
import {Animated, StyleSheet, View} from 'react-native';
import {colors, radius, sizes, spacing} from '../theme';

// A pulsing placeholder shaped like an ArticleCard.
export function SkeletonCard() {
  const opacity = useRef(new Animated.Value(0.4)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {toValue: 1, duration: 700, useNativeDriver: true}),
        Animated.timing(opacity, {toValue: 0.4, duration: 700, useNativeDriver: true}),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View style={[styles.card, {opacity}]} testID="skeleton-card">
      <View style={styles.thumb} />
      <View style={styles.lines}>
        <View style={[styles.line, styles.w90]} />
        <View style={[styles.line, styles.w70]} />
        <View style={[styles.line, styles.w40]} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.md,
  },
  thumb: {
    width: sizes.thumb,
    height: sizes.thumb,
    borderRadius: radius.input,
    backgroundColor: colors.surfaceAlt,
  },
  lines: {flex: 1, justifyContent: 'center', gap: spacing.sm},
  w90: {width: '90%'},
  w70: {width: '70%'},
  w40: {width: '40%'},
  line: {height: 12, borderRadius: 6, backgroundColor: colors.surfaceAlt},
});
