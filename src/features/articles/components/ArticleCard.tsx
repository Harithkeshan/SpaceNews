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

export const ArticleCard = React.memo(function ArticleCardView({
  item,
  isFavourite,
  onPress,
  onToggleFavourite,
}: Props) {
  return (
    <Pressable onPress={onPress} style={styles.card} testID={`card-${item.id}`}>
      <Image source={{uri: item.image_url}} style={styles.thumb} />
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={3}>
          {item.title}
        </Text>
        <View style={styles.meta}>
          <View style={styles.badge}>
            <Text style={styles.badgeText} numberOfLines={1}>
              {item.news_site}
            </Text>
          </View>
          <Text style={styles.time}>{timeAgo(item.published_at)}</Text>
        </View>
      </View>
      <FavouriteButton active={isFavourite} onPress={onToggleFavourite} />
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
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
  body: {flex: 1, gap: spacing.sm},
  title: {...typography.cardTitle, color: colors.textPrimary},
  meta: {flexDirection: 'row', alignItems: 'center', gap: spacing.sm},
  badge: {
    backgroundColor: colors.accentSoft,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    maxWidth: 120,
  },
  badgeText: {...typography.caption, color: colors.accent},
  time: {...typography.caption, color: colors.textSecondary},
});
