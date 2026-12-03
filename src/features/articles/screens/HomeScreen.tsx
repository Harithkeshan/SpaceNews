import React, {useCallback, useMemo, useState} from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useIsFocused, useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useAppDispatch, useAppSelector} from '../../../app/hooks';
import {toggleFavourite} from '../../favourites/favouritesSlice';
import {useGetListQuery} from '../articlesApi';
import {ArticleCard} from '../components/ArticleCard';
import {HeroCard} from '../components/HeroCard';
import {LaunchCard} from '../../launches/components/LaunchCard';
import {CONTENT_TYPES, ContentType, FavouriteItem, favouriteKey} from '../types';
import {SkeletonCard} from '../../../shared/components/Skeleton';
import {Starfield} from '../../../shared/components/Starfield';
import {EmptyState, ErrorView} from '../../../shared/components/StateViews';
import {colors, radius, sizes, spacing, typography} from '../../../shared/theme';
import type {RootStackParamList} from '../../../navigation/types';

export function HomeScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const dispatch = useAppDispatch();
  const focused = useIsFocused();
  const user = useAppSelector(s => s.auth.user);
  const favourites = useAppSelector(s => s.favourites.items);

  const [type, setType] = useState<ContentType>('articles');
  const [offset, setOffset] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const {data, isLoading, isFetching, isError, refetch} = useGetListQuery({
    type,
    offset,
  });

  const items = useMemo(
    () => (data?.results ?? []).map(a => ({...a, type}) as FavouriteItem),
    [data, type],
  );
  const hero = items[0];
  const rest = items.slice(1);
  const hasMore = !!data?.next;
  const loadingMore = isFetching && offset > 0 && !refreshing;

  const selectType = (next: ContentType) => {
    if (next !== type) {
      setType(next);
      setOffset(0);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      if (offset === 0) {
        await refetch();
      } else {
        setOffset(0); // offset change triggers a refetch of page 1
      }
    } finally {
      setTimeout(() => setRefreshing(false), 400);
    }
  }, [offset, refetch]);

  const onEndReached = () => {
    if (hasMore && !isFetching && items.length > 0) {
      setOffset(items.length);
    }
  };

  const open = (item: FavouriteItem) =>
    navigation.navigate('Details', {type: item.type, id: item.id});
  const toggle = (item: FavouriteItem) => dispatch(toggleFavourite(snapshot(item)));
  const isFav = (item: FavouriteItem) => !!favourites[favouriteKey(item.type, item.id)];

  const header = (
    <View>
      <View style={styles.greetingRow}>
        <View>
          <Text style={styles.hello}>Hello, {user?.firstName ?? 'Explorer'}</Text>
          <Text style={styles.sub}>What's happening in space</Text>
        </View>
      </View>
      <LaunchCard />
      <View style={styles.chips}>
        {CONTENT_TYPES.map(c => {
          const active = c.key === type;
          return (
            <Pressable
              key={c.key}
              onPress={() => selectType(c.key)}
              style={[styles.chip, active && styles.chipActive]}>
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {c.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {hero && (
        <HeroCard
          item={hero}
          isFavourite={isFav(hero)}
          onPress={() => open(hero)}
          onToggleFavourite={() => toggle(hero)}
        />
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <Starfield intensity={0.7} paused={!focused} />
      {isLoading && !data ? (
        <View style={styles.pad}>
          {[0, 1, 2, 3, 4].map(i => (
            <SkeletonCard key={i} />
          ))}
        </View>
      ) : isError && !data ? (
        <ErrorView onRetry={refetch} />
      ) : (
        <FlatList
          data={rest}
          keyExtractor={i => favouriteKey(i.type, i.id)}
          contentContainerStyle={styles.pad}
          ListHeaderComponent={header}
          renderItem={({item, index}) => (
            <ArticleCard
              index={index}
              item={item}
              isFavourite={isFav(item)}
              onPress={() => open(item)}
              onToggleFavourite={() => toggle(item)}
            />
          )}
          ListEmptyComponent={
            hero ? undefined : (
              <EmptyState
                icon="inbox"
                title="Nothing here yet"
                message="Pull down to refresh."
              />
            )
          }
          ListFooterComponent={
            loadingMore ? (
              <ActivityIndicator
                style={styles.footer}
                color={colors.accent}
                testID="loading-more"
              />
            ) : isError ? (
              <ErrorView
                message="Couldn't load more."
                onRetry={() => setOffset(items.length)}
              />
            ) : undefined
          }
          onEndReached={onEndReached}
          onEndReachedThreshold={0.5}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.accent}
              colors={[colors.accent]}
              progressBackgroundColor={colors.surface}
            />
          }
        />
      )}
    </SafeAreaView>
  );
}

function snapshot(i: FavouriteItem): FavouriteItem {
  return {
    id: i.id,
    type: i.type,
    title: i.title,
    image_url: i.image_url,
    news_site: i.news_site,
    published_at: i.published_at,
    summary: i.summary,
  };
}

const styles = StyleSheet.create({
  screen: {flex: 1, backgroundColor: colors.background},
  pad: {padding: spacing.lg},
  greetingRow: {marginBottom: spacing.lg},
  hello: {...typography.title, color: colors.textPrimary},
  sub: {...typography.body, color: colors.textSecondary},
  chips: {flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg},
  chip: {
    minHeight: sizes.minTouch,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
    justifyContent: 'center',
  },
  chipActive: {backgroundColor: colors.accent},
  chipText: {...typography.cardTitle, fontSize: 14, color: colors.textSecondary},
  chipTextActive: {color: colors.onAccent},
  footer: {paddingVertical: spacing.xl},
});
