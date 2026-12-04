import React from 'react';
import {FlatList, Image, StyleSheet, Text, View} from 'react-native';
import {FavouriteItem, favouriteKey} from '../../articles/types';
import {Icon} from '../../../shared/components/Icon';
import {PressableScale} from '../../../shared/components/PressableScale';
import {colors, radius, spacing, typography} from '../../../shared/theme';

type Props = {
  items: FavouriteItem[];
  onOpen: (item: FavouriteItem) => void;
};

// A sideways row of the stories saved most recently. Tap one to open it.
export function RecentlySaved({items, onOpen}: Props) {
  if (items.length === 0) {
    return (
      <View style={styles.empty}>
        <Icon name="heart" size={20} color={colors.textSecondary} />
        <Text style={styles.emptyText}>Stories you save will show up here.</Text>
      </View>
    );
  }

  return (
    <FlatList
      horizontal
      data={items}
      keyExtractor={i => favouriteKey(i.type, i.id)}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
      renderItem={({item}) => (
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel={`Open ${item.title}`}
          onPress={() => onOpen(item)}
          style={styles.item}>
          <Image source={{uri: item.image_url}} style={styles.image} />
          <Text style={styles.title} numberOfLines={2}>
            {item.title}
          </Text>
        </PressableScale>
      )}
    />
  );
}

const ITEM_WIDTH = 150;

const styles = StyleSheet.create({
  row: {gap: spacing.md},
  item: {width: ITEM_WIDTH, gap: spacing.sm},
  image: {
    width: ITEM_WIDTH,
    height: 100,
    borderRadius: radius.input,
    backgroundColor: colors.surfaceAlt,
  },
  title: {...typography.caption, color: colors.textPrimary},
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
