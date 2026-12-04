import React from 'react';
import {Image, StyleSheet, Text, View} from 'react-native';
import {useGetNextLaunchQuery} from '../launchesApi';
import {pad2, splitCountdown} from '../countdown';
import {useNow} from '../useNow';
import {FadeToDark} from '../../../shared/components/FadeToDark';
import {Icon} from '../../../shared/components/Icon';
import {PressableScale} from '../../../shared/components/PressableScale';
import {colors, radius, sizes, spacing, typography} from '../../../shared/theme';

function Tile({value, label}: {value: string; label: string}) {
  return (
    <View style={styles.tile}>
      <Text style={styles.tileNumber} testID={`launch-${label.toLowerCase()}`}>
        {value}
      </Text>
      <Text style={styles.tileLabel}>{label}</Text>
    </View>
  );
}

// "Next launch" card for Home: a live countdown to the next rocket launch.
export function LaunchCard() {
  const {data: launch, isLoading, isError, refetch} = useGetNextLaunchQuery();
  const now = useNow();

  if (isLoading) {
    return <View style={[styles.card, styles.placeholder]} testID="launch-loading" />;
  }

  if (isError) {
    return (
      <View style={[styles.card, styles.errorRow]}>
        <Icon name="cloud-off" size={20} color={colors.textSecondary} />
        <Text style={styles.errorText}>Couldn't load the next launch.</Text>
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Try loading the next launch again"
          onPress={refetch}
          style={styles.retry}>
          <Text style={styles.retryText}>Retry</Text>
        </PressableScale>
      </View>
    );
  }

  const target = launch ? Date.parse(launch.net) : NaN;
  if (!launch || Number.isNaN(target)) {
    return null;
  }

  const left = splitCountdown(target, now);
  const details = [launch.lsp_name, launch.mission_type].filter(Boolean).join(' · ');

  return (
    <View
      style={styles.card}
      accessible
      accessibilityLabel={
        left.done
          ? `Next launch: ${launch.name}. The launch window is open.`
          : `Next launch: ${launch.name}, in ${left.days} days, ${left.hours} hours and ${left.minutes} minutes.`
      }>
      {!!launch.image && (
        <Image source={{uri: launch.image}} style={StyleSheet.absoluteFill} />
      )}
      <View style={styles.tint} />
      <FadeToDark strength={0.9} />

      <View style={styles.content}>
        <View style={styles.topRow}>
          <Text style={styles.kicker}>NEXT LAUNCH</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{launch.status.abbrev}</Text>
          </View>
        </View>
        <Text style={styles.name} numberOfLines={2}>
          {launch.name}
        </Text>
        {!!details && <Text style={styles.details}>{details}</Text>}
        {!!launch.location && (
          <View style={styles.locationRow}>
            <Icon name="map-pin" size={14} color={colors.textSecondary} />
            <Text style={styles.location} numberOfLines={1}>
              {launch.location}
            </Text>
          </View>
        )}

        {left.done ? (
          <Text style={styles.open}>The launch window is open</Text>
        ) : (
          <View style={styles.tiles}>
            <Tile value={pad2(left.days)} label="DAYS" />
            <Tile value={pad2(left.hours)} label="HRS" />
            <Tile value={pad2(left.minutes)} label="MIN" />
            <Tile value={pad2(left.seconds)} label="SEC" />
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.card,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    marginBottom: spacing.lg,
  },
  placeholder: {height: 200, opacity: 0.6},
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
  },
  errorText: {...typography.body, color: colors.textSecondary, flex: 1},
  retry: {
    minHeight: sizes.minTouch,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
  },
  retryText: {...typography.cardTitle, color: colors.accent},
  tint: {...StyleSheet.absoluteFill, backgroundColor: colors.overlay},
  content: {padding: spacing.lg, gap: spacing.sm},
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  kicker: {...typography.caption, color: colors.accent, letterSpacing: 1},
  badge: {
    backgroundColor: colors.accentSoft,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  badgeText: {...typography.caption, color: colors.accent},
  name: {...typography.heading, color: colors.textPrimary},
  details: {...typography.body, color: colors.textSecondary},
  locationRow: {flexDirection: 'row', alignItems: 'center', gap: spacing.xs},
  location: {...typography.caption, color: colors.textSecondary, flex: 1},
  tiles: {flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm},
  tile: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: colors.overlay,
    borderRadius: radius.input,
    paddingVertical: spacing.sm,
  },
  tileNumber: {...typography.heading, color: colors.textPrimary},
  tileLabel: {...typography.caption, color: colors.textSecondary},
  open: {...typography.cardTitle, color: colors.accent, marginTop: spacing.sm},
});
