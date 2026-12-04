import React, {useMemo} from 'react';
import {ScrollView, StyleSheet, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {
  CompositeNavigationProp,
  useIsFocused,
  useNavigation,
} from '@react-navigation/native';
import type {BottomTabNavigationProp} from '@react-navigation/bottom-tabs';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useAppDispatch, useAppSelector} from '../../../app/hooks';
import {CONTENT_TYPES, ContentType, FavouriteItem} from '../../articles/types';
import {logout} from '../authSlice';
import {
  accountLabel,
  countByType,
  daysInOrbit,
  fullName,
  initialOf,
  memberSince,
  recentFavourites,
  sourceCount,
  topSource,
} from '../profile';
import {OrbitAvatar} from '../components/OrbitAvatar';
import {RankCard} from '../components/RankCard';
import {RecentlySaved} from '../components/RecentlySaved';
import {Button} from '../../../shared/components/Button';
import {FadeInUp} from '../../../shared/components/FadeInUp';
import {Icon} from '../../../shared/components/Icon';
import {Starfield} from '../../../shared/components/Starfield';
import {colors, radius, spacing, typography} from '../../../shared/theme';
import type {RootStackParamList, TabParamList} from '../../../navigation/types';

type IconName = React.ComponentProps<typeof Icon>['name'];
type Nav = CompositeNavigationProp<
  BottomTabNavigationProp<TabParamList>,
  NativeStackNavigationProp<RootStackParamList>
>;

const TYPE_COLORS: Record<ContentType, string> = {
  articles: colors.accent,
  blogs: colors.textPrimary,
  reports: colors.textSecondary,
};

function SectionTitle({children}: {children: string}) {
  return <Text style={styles.sectionTitle}>{children}</Text>;
}

function Stat({icon, value, label}: {icon: IconName; value: string; label: string}) {
  return (
    <View style={styles.stat}>
      <Icon name={icon} size={18} color={colors.accent} />
      <Text style={styles.statValue} numberOfLines={1}>
        {value}
      </Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

// One bar split by content type, with a small legend underneath.
function TypeBar({counts, total}: {counts: Record<ContentType, number>; total: number}) {
  if (total === 0) {
    return null;
  }
  return (
    <View style={styles.typeBlock}>
      <View style={styles.bar}>
        {CONTENT_TYPES.filter(c => counts[c.key] > 0).map(c => (
          <View
            key={c.key}
            style={{flex: counts[c.key], backgroundColor: TYPE_COLORS[c.key]}}
          />
        ))}
      </View>
      <View style={styles.legend}>
        {CONTENT_TYPES.map(c => (
          <View key={c.key} style={styles.legendItem}>
            <View style={[styles.dot, {backgroundColor: TYPE_COLORS[c.key]}]} />
            <Text style={styles.legendText}>
              {c.label} {counts[c.key]}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function InfoRow({icon, label, value}: {icon: IconName; label: string; value: string}) {
  return (
    <View style={styles.row}>
      <Icon name={icon} size={20} color={colors.accent} />
      <View style={styles.rowText}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.rowValue}>{value}</Text>
      </View>
    </View>
  );
}

export function ProfileScreen() {
  const dispatch = useAppDispatch();
  const focused = useIsFocused();
  const navigation = useNavigation<Nav>();
  const user = useAppSelector(s => s.auth.user);
  const favourites = useAppSelector(s => s.favourites.items);
  const counts = useMemo(() => countByType(favourites), [favourites]);
  const recent = useMemo(() => recentFavourites(favourites), [favourites]);
  const total = Object.keys(favourites).length;

  if (!user) {
    return null;
  }
  const isLocal = user.source === 'local';
  const orbitDay = daysInOrbit(user.createdAt);
  const crewLine = orbitDay ? `Day ${orbitDay} in orbit` : 'Demo crew';
  const since = memberSince(user.createdAt);
  const open = (item: FavouriteItem) =>
    navigation.navigate('Details', {type: item.type, id: item.id});

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <Starfield intensity={0.7} paused={!focused} />
      <ScrollView contentContainerStyle={styles.content}>
        <FadeInUp id="profile:header">
          <View style={styles.header}>
            <OrbitAvatar imageUri={user.image} initial={initialOf(user)} />
            <Text style={styles.name}>{fullName(user)}</Text>
            <Text style={styles.sub}>
              @{user.username} · {crewLine}
            </Text>
          </View>
        </FadeInUp>

        <FadeInUp id="profile:rank" index={1}>
          <RankCard saved={total} />
        </FadeInUp>

        <FadeInUp id="profile:stats" index={2}>
          <View style={styles.card}>
            <View style={styles.stats}>
              <Stat icon="heart" value={String(total)} label="Saved" />
              <Stat icon="globe" value={String(sourceCount(favourites))} label="Sources" />
              <Stat icon="star" value={topSource(favourites) ?? '—'} label="Top source" />
            </View>
            <TypeBar counts={counts} total={total} />
          </View>
        </FadeInUp>

        <FadeInUp id="profile:recent" index={3}>
          <View style={styles.section}>
            <SectionTitle>RECENTLY SAVED</SectionTitle>
            <RecentlySaved items={recent} onOpen={open} />
          </View>
        </FadeInUp>

        <FadeInUp id="profile:account" index={4}>
          <View style={styles.section}>
            <SectionTitle>ACCOUNT</SectionTitle>
            <View style={styles.card}>
              {!!user.email && <InfoRow icon="mail" label="Email" value={user.email} />}
              <InfoRow
                icon={isLocal ? 'smartphone' : 'cloud'}
                label={accountLabel(user)}
                value={isLocal ? 'Stored only on this phone' : 'DummyJSON demo server'}
              />
              {!!since && <InfoRow icon="calendar" label="Member since" value={since} />}
            </View>
          </View>
        </FadeInUp>

        <Button title="Log out" onPress={() => dispatch(logout())} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {flex: 1, backgroundColor: colors.background},
  content: {padding: spacing.lg, gap: spacing.lg},
  header: {alignItems: 'center', gap: spacing.xs},
  name: {...typography.title, color: colors.textPrimary, textAlign: 'center'},
  sub: {...typography.body, color: colors.textSecondary, textAlign: 'center'},
  section: {gap: spacing.md},
  sectionTitle: {...typography.caption, color: colors.accent, letterSpacing: 1},
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.xl,
    gap: spacing.lg,
  },
  stats: {flexDirection: 'row', gap: spacing.sm},
  stat: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.input,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
  },
  statValue: {...typography.heading, color: colors.textPrimary},
  statLabel: {...typography.caption, color: colors.textSecondary},
  typeBlock: {gap: spacing.sm},
  bar: {
    flexDirection: 'row',
    height: 10,
    borderRadius: radius.pill,
    overflow: 'hidden',
    backgroundColor: colors.surfaceAlt,
  },
  legend: {flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md},
  legendItem: {flexDirection: 'row', alignItems: 'center', gap: spacing.xs},
  dot: {width: 8, height: 8, borderRadius: radius.pill},
  legendText: {...typography.caption, color: colors.textSecondary},
  row: {flexDirection: 'row', alignItems: 'center', gap: spacing.md},
  rowText: {flex: 1},
  rowLabel: {...typography.caption, color: colors.textSecondary},
  rowValue: {...typography.body, color: colors.textPrimary},
});
