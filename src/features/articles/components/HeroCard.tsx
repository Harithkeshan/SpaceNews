import React from 'react';
import {Image, Pressable, StyleSheet, Text, View} from 'react-native';
import {FavouriteButton} from './FavouriteButton';
import {timeAgo} from '../utils';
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
  return (
    <Pressable onPress={onPress} style={styles.card} testID="hero-card">
      <Image source={{uri: item.image_url}} style={StyleSheet.absoluteFill} />
      <View style={styles.shade} />
      <View style={styles.fav}>
        <FavouriteButton active={isFavourite} onPress={onToggleFavourite} overlay />
      </View>
      <View style={styles.text}>
        <Text style={styles.kicker}>
          LATEST · {item.news_site.toUpperCase()} · {timeAgo(item.published_at)}
        </Text>
        <Text style={styles.title} numberOfLines={3}>
          {item.title}
        </Text>
      </View>
    </Pressable>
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
  // Dark layer so white text stays readable on any photo.
  shade: {...StyleSheet.absoluteFill, backgroundColor: colors.overlay},
  fav: {position: 'absolute', top: spacing.sm, right: spacing.sm},
  text: {padding: spacing.lg, gap: spacing.sm},
  kicker: {...typography.caption, color: colors.accent, letterSpacing: 0.5},
  title: {...typography.heading, color: colors.textPrimary},
});
