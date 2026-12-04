import React from 'react';
import {Image, StyleSheet, Text, View} from 'react-native';
import {FavouriteButton} from './FavouriteButton';
import {FadeToDark} from '../../../shared/components/FadeToDark';
import {PressableScale} from '../../../shared/components/PressableScale';
import {cleanSummary, timeAgo} from '../utils';
import type {FavouriteItem} from '../types';
import {colors, radius, sizes, spacing, typography} from '../../../shared/theme';

type Props = {
  item: FavouriteItem;
  isFavourite: boolean;
  onPress: () => void;
  onToggleFavourite: () => void;
};

// Big featured card shown first on Home. It is the first item of the feed,
// and the list below starts at item 2, so it never appears twice.
export function HeroCard({item, isFavourite, onPress, onToggleFavourite}: Props) {
  const summary = cleanSummary(item.summary);
  return (
    <PressableScale onPress={onPress} style={styles.card} scaleTo={0.98} testID="hero-card">
      <Image source={{uri: item.image_url}} style={StyleSheet.absoluteFill} />
      <FadeToDark />
      <View style={styles.fav}>
        <FavouriteButton active={isFavourite} onPress={onToggleFavourite} overlay />
      </View>
      <View style={styles.text}>
        <Text style={styles.kicker}>
          LATEST · {item.news_site.toUpperCase()} · {timeAgo(item.published_at)}
        </Text>
        <Text style={styles.title} numberOfLines={2}>
          {item.title}
        </Text>
        {!!summary && (
          <Text style={styles.summary} numberOfLines={2} testID="hero-summary">
            {summary}
          </Text>
        )}
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: {
    height: sizes.heroHeight + 40,
    borderRadius: radius.card,
    overflow: 'hidden',
    backgroundColor: colors.surfaceAlt,
    marginBottom: spacing.lg,
    justifyContent: 'flex-end',
  },
  fav: {position: 'absolute', top: spacing.sm, right: spacing.sm},
  text: {padding: spacing.lg, gap: spacing.sm},
  kicker: {...typography.caption, color: colors.accent, letterSpacing: 0.5},
  title: {...typography.heading, fontSize: 24, lineHeight: 30, color: colors.textPrimary},
  summary: {...typography.small, color: colors.textSecondary},
});
