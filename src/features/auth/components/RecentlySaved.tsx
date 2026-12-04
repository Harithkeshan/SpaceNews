import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import type {FavouriteItem} from '../../articles/types';
import {StoryRow} from '../../articles/components/StoryRow';
import {Icon} from '../../../shared/components/Icon';
import {colors, radius, spacing, typography} from '../../../shared/theme';

type Props = {
  items: FavouriteItem[];
  onOpen: (item: FavouriteItem) => void;
};

// The stories saved most recently, or a hint when nothing is saved yet.
export function RecentlySaved({items, onOpen}: Props) {
  if (items.length === 0) {
    return (
      <View style={styles.empty}>
        <Icon name="heart" size={20} color={colors.textSecondary} />
        <Text style={styles.emptyText}>Stories you save will show up here.</Text>
      </View>
    );
  }
  return <StoryRow items={items} onOpen={onOpen} />;
}

const styles = StyleSheet.create({
  empty: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.lg,
  },
  emptyText: {...typography.body, color: colors.textSecondary, flex: 1},
});
