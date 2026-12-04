import React, {useEffect, useRef} from 'react';
import {Animated, Easing, StyleSheet, Text, View} from 'react-native';
import {rankFor} from '../profile';
import {Icon} from '../../../shared/components/Icon';
import {colors, radius, spacing, typography} from '../../../shared/theme';

// Crew rank with a progress bar to the next one.
export function RankCard({saved}: {saved: number}) {
  const rank = rankFor(saved);
  const fill = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fill, {
      toValue: rank.progress,
      duration: 700,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false, // animates width, which the native driver cannot
    }).start();
  }, [rank.progress, fill]);

  const hint = rank.next
    ? `${rank.remaining} more saved ${rank.remaining === 1 ? 'story' : 'stories'} to reach ${rank.next}`
    : 'Top rank reached. Well done, Flight Director!';

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Icon name="award" size={18} color={colors.accent} />
        <Text style={styles.kicker}>CREW RANK</Text>
      </View>
      <Text style={styles.name}>{rank.name}</Text>
      <View style={styles.track}>
        <Animated.View
          style={[
            styles.fill,
            {width: fill.interpolate({inputRange: [0, 1], outputRange: ['0%', '100%']})},
          ]}
        />
      </View>
      <Text style={styles.hint}>{hint}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.xl,
    gap: spacing.sm,
  },
  row: {flexDirection: 'row', alignItems: 'center', gap: spacing.sm},
  kicker: {...typography.caption, color: colors.accent, letterSpacing: 1},
  name: {...typography.title, color: colors.textPrimary},
  track: {
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
    overflow: 'hidden',
    marginTop: spacing.xs,
  },
  fill: {height: 8, borderRadius: radius.pill, backgroundColor: colors.accent},
  hint: {...typography.body, color: colors.textSecondary},
});
