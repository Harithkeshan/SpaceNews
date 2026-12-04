import React, {useMemo} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {useGetMoreFromSourceQuery} from '../articlesApi';
import {ContentType, FavouriteItem} from '../types';
import {StoryRow, STORY_WIDTH} from './StoryRow';
import {PressableScale} from '../../../shared/components/PressableScale';
import {colors, radius, sizes, spacing, typography} from '../../../shared/theme';

type Props = {
  type: ContentType;
  site: string;
  /** The story being read, which is left out of the row. */
  excludeId: number;
  onOpen: (item: FavouriteItem) => void;
};

// "More from NASA": the newest stories from the same news site.
export function MoreFromSource({type, site, excludeId, onOpen}: Props) {
  const {data, isLoading, isError, refetch} = useGetMoreFromSourceQuery({
    type,
    site,
    excludeId,
  });

  const items = useMemo<FavouriteItem[]>(
    () =>
      (data ?? []).map(a => ({
        id: a.id,
        type,
        title: a.title,
        image_url: a.image_url,
        news_site: a.news_site,
        published_at: a.published_at,
        summary: a.summary,
      })),
    [data, type],
  );

  if (isError) {
    return (
      <View style={styles.errorRow}>
        <Text style={styles.errorText}>Couldn't load more stories.</Text>
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Try loading more stories again"
          onPress={refetch}
          style={styles.retry}>
          <Text style={styles.retryText}>Retry</Text>
        </PressableScale>
      </View>
    );
  }

  if (!isLoading && items.length === 0) {
    return null;
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.heading}>MORE FROM {site.toUpperCase()}</Text>
      {isLoading ? (
        <View style={styles.placeholders} testID="more-loading">
          {[0, 1, 2].map(i => (
            <View key={i} style={styles.placeholder} />
          ))}
        </View>
      ) : (
        <StoryRow items={items} onOpen={onOpen} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {gap: spacing.md},
  heading: {...typography.caption, color: colors.accent, letterSpacing: 1},
  placeholders: {flexDirection: 'row', gap: spacing.md},
  placeholder: {
    width: STORY_WIDTH,
    height: 100,
    borderRadius: radius.input,
    backgroundColor: colors.surfaceAlt,
    opacity: 0.5,
  },
  errorRow: {flexDirection: 'row', alignItems: 'center', gap: spacing.sm},
  errorText: {...typography.body, color: colors.textSecondary, flex: 1},
  retry: {
    minHeight: sizes.minTouch,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
  },
  retryText: {...typography.cardTitle, color: colors.accent},
});
