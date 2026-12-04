import React, {useMemo} from 'react';
import {FlatList, StyleSheet, Text} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useIsFocused, useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useAppDispatch, useAppSelector} from '../../../app/hooks';
import {toggleFavourite} from '../favouritesSlice';
import {ArticleCard} from '../../articles/components/ArticleCard';
import {EmptyState} from '../../../shared/components/StateViews';
import {Starfield} from '../../../shared/components/Starfield';
import {colors, spacing, typography} from '../../../shared/theme';
import type {RootStackParamList} from '../../../navigation/types';

export function FavouritesScreen() {
  const dispatch = useAppDispatch();
  const focused = useIsFocused();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  // Select the stored object itself, which only changes when a favourite does,
  // and build the list from it. A selector that returned a new array every time
  // would redraw this screen on every state change.
  const saved = useAppSelector(s => s.favourites.items);
  const items = useMemo(() => Object.values(saved), [saved]);

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <Starfield intensity={0.7} paused={!focused} />
      <FlatList
        data={items}
        keyExtractor={i => `${i.type}:${i.id}`}
        contentContainerStyle={styles.pad}
        ListHeaderComponent={<Text style={styles.title}>Favourites</Text>}
        ListEmptyComponent={
          <EmptyState
            title="No stars saved yet"
            message="Tap the heart on any story to keep it here."
          />
        }
        renderItem={({item}) => (
          <ArticleCard
            item={item}
            isFavourite
            onPress={() => navigation.navigate('Details', {type: item.type, id: item.id})}
            onToggleFavourite={() => dispatch(toggleFavourite(item))}
          />
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {flex: 1, backgroundColor: colors.background},
  pad: {padding: spacing.lg},
  title: {...typography.title, color: colors.textPrimary, marginBottom: spacing.lg},
});
