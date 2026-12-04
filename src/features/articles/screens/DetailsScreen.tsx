import React, {useRef} from 'react';
import {
  Animated,
  Pressable,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useAppDispatch, useAppSelector} from '../../../app/hooks';
import {toggleFavourite} from '../../favourites/favouritesSlice';
import {useGetDetailQuery} from '../articlesApi';
import {useGetFullStoryQuery} from '../fullTextApi';
import {FavouriteButton} from '../components/FavouriteButton';
import {FullStory} from '../components/FullStory';
import {MoreFromSource} from '../components/MoreFromSource';
import {FavouriteItem, favouriteKey} from '../types';
import {authorLine, timeAgo, typeLabel, wasUpdated} from '../utils';
import {FadeToDark} from '../../../shared/components/FadeToDark';
import {Icon} from '../../../shared/components/Icon';
import {InfoRow} from '../../../shared/components/InfoRow';
import {ErrorView} from '../../../shared/components/StateViews';
import {formatDateTime} from '../../../shared/format';
import {colors, radius, sizes, spacing, typography} from '../../../shared/theme';
import type {RootStackParamList} from '../../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Details'>;

const HEADER_HEIGHT = 320;
// How far the rounded sheet overlaps the bottom of the photo.
const SHEET_OVERLAP = 28;

// Receives only {type, id} and loads the full item itself.
export function DetailsScreen({route, navigation}: Props) {
  const {type, id} = route.params;
  const dispatch = useAppDispatch();
  const insets = useSafeAreaInsets();
  const scrollY = useRef(new Animated.Value(0)).current;
  const isFav = useAppSelector(s => !!s.favourites.items[favouriteKey(type, id)]);
  const {data, isLoading, isError, refetch} = useGetDetailQuery({type, id});
  // The same request FullStory makes, so it is shared and not sent twice.
  // Once the full text is on screen, the short API summary is no longer needed.
  const fullStory = useGetFullStoryQuery(data?.url ?? '', {skip: !data});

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

  const openRelated = (item: FavouriteItem) =>
    navigation.push('Details', {type: item.type, id: item.id});

  const share = async () => {
    if (!data) {
      return;
    }
    try {
      await Share.share({message: `${data.title}\n${data.url}`});
    } catch {
      // The user closed the share sheet or sharing is not available.
    }
  };

  // The photo scrolls slower than the text, and stretches when pulled down.
  const photoMotion = {
    transform: [
      {
        translateY: scrollY.interpolate({
          inputRange: [-HEADER_HEIGHT, 0, HEADER_HEIGHT],
          outputRange: [-HEADER_HEIGHT / 2, 0, HEADER_HEIGHT * 0.4],
          extrapolate: 'clamp',
        }),
      },
      {
        scale: scrollY.interpolate({
          inputRange: [-HEADER_HEIGHT, 0],
          outputRange: [2, 1],
          extrapolateRight: 'clamp',
        }),
      },
    ],
  };

  return (
    <View style={styles.screen}>
      {isLoading ? (
        <View style={styles.center}>
          <Text style={styles.muted}>Loading…</Text>
        </View>
      ) : isError || !data ? (
        <View style={[styles.center, {paddingTop: insets.top + sizes.minTouch}]}>
          <ErrorView onRetry={refetch} />
        </View>
      ) : (
        <>
          <Animated.Image
            source={{uri: data.image_url}}
            style={[styles.photo, photoMotion]}
          />
          <Animated.ScrollView
            scrollEventThrottle={16}
            onScroll={Animated.event(
              [{nativeEvent: {contentOffset: {y: scrollY}}}],
              {useNativeDriver: true},
            )}
            contentContainerStyle={[
              styles.scrollContent,
              {paddingBottom: insets.bottom + spacing.xl},
            ]}>
            <View style={styles.photoSpace}>
              <FadeToDark strength={0.5} />
            </View>
            <View style={styles.sheet}>
              <View style={styles.tags}>
                <View style={styles.tag}>
                  <Text style={styles.tagText}>{typeLabel(type)}</Text>
                </View>
                {!!data.featured && (
                  <View style={[styles.tag, styles.tagFeatured]}>
                    <Icon name="star" size={12} color={colors.accent} />
                    <Text style={[styles.tagText, styles.tagFeaturedText]}>
                      Featured
                    </Text>
                  </View>
                )}
              </View>
              <View style={styles.meta}>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{data.news_site}</Text>
                </View>
                <Icon name="clock" size={14} color={colors.textSecondary} />
                <Text style={styles.time}>{timeAgo(data.published_at)}</Text>
              </View>
              <Text style={styles.title}>{data.title}</Text>
              {!fullStory.data && <Text style={styles.summary}>{data.summary}</Text>}
              <FullStory
                url={data.url}
                onOpenOriginal={() =>
                  navigation.navigate('Reader', {
                    url: data.url,
                    title: data.news_site,
                  })
                }
              />

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>STORY DETAILS</Text>
                <View style={styles.card}>
                  <InfoRow icon="globe" label="Source" value={data.news_site} />
                  {!!authorLine(data.authors, data.news_site) && (
                    <InfoRow
                      icon="edit-3"
                      label="Author"
                      value={authorLine(data.authors, data.news_site) ?? ''}
                    />
                  )}
                  {!!formatDateTime(data.published_at) && (
                    <InfoRow
                      icon="calendar"
                      label="Published"
                      value={formatDateTime(data.published_at) ?? ''}
                    />
                  )}
                  {wasUpdated(data.published_at, data.updated_at) && (
                    <InfoRow
                      icon="refresh-cw"
                      label="Updated"
                      value={formatDateTime(data.updated_at) ?? ''}
                    />
                  )}
                </View>
              </View>

              <MoreFromSource
                type={type}
                site={data.news_site}
                excludeId={data.id}
                onOpen={openRelated}
              />
            </View>
          </Animated.ScrollView>
        </>
      )}

      <View style={[styles.topBar, {paddingTop: insets.top + spacing.sm}]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => navigation.goBack()}
          style={styles.round}>
          <Icon name="arrow-left" />
        </Pressable>
        <View style={styles.actions}>
          {!!data && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Share this story"
              onPress={share}
              style={styles.round}>
              <Icon name="share-2" />
            </Pressable>
          )}
          <FavouriteButton active={isFav} onPress={toggle} overlay />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {flex: 1, backgroundColor: colors.background},
  photo: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: HEADER_HEIGHT,
    backgroundColor: colors.surfaceAlt,
  },
  scrollContent: {flexGrow: 1},
  photoSpace: {height: HEADER_HEIGHT - SHEET_OVERLAP},
  sheet: {
    flexGrow: 1,
    backgroundColor: colors.background,
    borderTopLeftRadius: radius.card + 12,
    borderTopRightRadius: radius.card + 12,
    padding: spacing.xl,
    gap: spacing.lg,
  },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
  },
  actions: {flexDirection: 'row', gap: spacing.sm},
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
  summary: {...typography.reading, color: colors.textPrimary},
  tags: {flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm},
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  tagText: {...typography.caption, color: colors.textSecondary},
  tagFeatured: {borderColor: colors.accent, backgroundColor: colors.accentSoft},
  tagFeaturedText: {color: colors.accent},
  section: {gap: spacing.md},
  sectionTitle: {...typography.caption, color: colors.accent, letterSpacing: 1},
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.xl,
    gap: spacing.lg,
  },
});
