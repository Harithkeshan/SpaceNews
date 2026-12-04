import React from 'react';
import {FlatList, Image, StyleSheet, Text} from 'react-native';
import {FavouriteItem, favouriteKey} from '../types';
import {PressableScale} from '../../../shared/components/PressableScale';
import {colors, radius, spacing, typography} from '../../../shared/theme';

type Props = {
  items: FavouriteItem[];
  onOpen: (item: FavouriteItem) => void;
};

export const STORY_WIDTH = 150;

// A sideways row of small story cards (photo and title). Tap one to open it.
export function StoryRow({items, onOpen}: Props) {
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

const styles = StyleSheet.create({
  row: {gap: spacing.md},
  item: {width: STORY_WIDTH, gap: spacing.sm},
  image: {
    width: STORY_WIDTH,
    height: 100,
    borderRadius: radius.input,
    backgroundColor: colors.surfaceAlt,
  },
  title: {...typography.caption, color: colors.textPrimary},
});
