import React from 'react';
import {Image, Linking, Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useAppDispatch, useAppSelector} from '../../../app/hooks';
import {toggleFavourite} from '../../favourites/favouritesSlice';
import {useGetDetailQuery} from '../articlesApi';
import {FavouriteButton} from '../components/FavouriteButton';
import {favouriteKey} from '../types';
import {timeAgo} from '../utils';
import {Button} from '../../../shared/components/Button';
import {Icon} from '../../../shared/components/Icon';
import {ErrorView} from '../../../shared/components/StateViews';
import {colors, radius, sizes, spacing, typography} from '../../../shared/theme';
import type {RootStackParamList} from '../../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Details'>;

// Receives only {type, id} and loads the full item itself.
export function DetailsScreen({route, navigation}: Props) {
  const {type, id} = route.params;
  const dispatch = useAppDispatch();
  const isFav = useAppSelector(s => !!s.favourites.items[favouriteKey(type, id)]);
  const {data, isLoading, isError, refetch} = useGetDetailQuery({type, id});

  const toggle = () => {
    if (!data) {
      return;
    }
    dispatch(
      toggleFavourite({
        id: data.id,
        type,
        title: data.title,
        image_url: data.image_url,
        news_site: data.news_site,
        published_at: data.published_at,
        summary: data.summary,
      }),
    );
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <View style={styles.topBar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => navigation.goBack()}
          style={styles.round}>
          <Icon name="arrow-left" />
        </Pressable>
        <FavouriteButton active={isFav} onPress={toggle} overlay />
      </View>

      {isLoading ? (
        <View style={styles.center}>
          <Text style={styles.muted}>Loading…</Text>
        </View>
      ) : isError || !data ? (
        <ErrorView onRetry={refetch} />
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <Image source={{uri: data.image_url}} style={styles.image} />
          <View style={styles.meta}>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{data.news_site}</Text>
            </View>
            <Icon name="clock" size={14} color={colors.textSecondary} />
            <Text style={styles.time}>{timeAgo(data.published_at)}</Text>
          </View>
          <Text style={styles.title}>{data.title}</Text>
          <Text style={styles.summary}>{data.summary}</Text>
          <Button title="Read full article" onPress={() => Linking.openURL(data.url)} />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {flex: 1, backgroundColor: colors.background},
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  round: {
    width: sizes.minTouch,
    height: sizes.minTouch,
    borderRadius: radius.pill,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  muted: {...typography.body, color: colors.textSecondary},
  content: {padding: spacing.lg, gap: spacing.lg},
  image: {
    width: '100%',
    height: 220,
    borderRadius: radius.card,
    backgroundColor: colors.surfaceAlt,
  },
  meta: {flexDirection: 'row', alignItems: 'center', gap: spacing.sm},
  badge: {
    backgroundColor: colors.accentSoft,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  badgeText: {...typography.caption, color: colors.accent},
  time: {...typography.caption, color: colors.textSecondary},
  title: {...typography.title, fontSize: 24, color: colors.textPrimary},
  summary: {...typography.body, color: colors.textSecondary},
});
