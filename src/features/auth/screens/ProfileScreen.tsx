import React, {useMemo} from 'react';
import {Image, ScrollView, StyleSheet, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useIsFocused, useNavigation} from '@react-navigation/native';
import type {BottomTabNavigationProp} from '@react-navigation/bottom-tabs';
import {useAppDispatch, useAppSelector} from '../../../app/hooks';
import {CONTENT_TYPES} from '../../articles/types';
import {logout} from '../authSlice';
import {accountLabel, countByType, fullName, initialOf, memberSince} from '../profile';
import {Button} from '../../../shared/components/Button';
import {Icon} from '../../../shared/components/Icon';
import {Starfield} from '../../../shared/components/Starfield';
import {colors, radius, spacing, typography} from '../../../shared/theme';
import type {TabParamList} from '../../../navigation/types';

type IconName = React.ComponentProps<typeof Icon>['name'];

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
  const navigation = useNavigation<BottomTabNavigationProp<TabParamList>>();
  const user = useAppSelector(s => s.auth.user);
  const favourites = useAppSelector(s => s.favourites.items);
  const counts = useMemo(() => countByType(favourites), [favourites]);
  const total = Object.keys(favourites).length;

  if (!user) {
    return null;
  }
  const since = memberSince(user.createdAt);
  const isLocal = user.source === 'local';

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <Starfield intensity={0.7} paused={!focused} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          {user.image ? (
            <Image source={{uri: user.image}} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.initialAvatar]}>
              <Text style={styles.initial}>{initialOf(user)}</Text>
            </View>
          )}
          <Text style={styles.name}>{fullName(user)}</Text>
          <Text style={styles.sub}>@{user.username}</Text>
          <View style={styles.badge}>
            <Icon
              name={isLocal ? 'smartphone' : 'cloud'}
              size={14}
              color={colors.accent}
            />
            <Text style={styles.badgeText}>{accountLabel(user)}</Text>
          </View>
        </View>

        <View style={styles.card}>
          {!!user.email && <InfoRow icon="mail" label="Email" value={user.email} />}
          <InfoRow
            icon={isLocal ? 'smartphone' : 'cloud'}
            label="Stored"
            value={isLocal ? 'Only on this phone' : 'DummyJSON demo server'}
          />
          {!!since && <InfoRow icon="calendar" label="Member since" value={since} />}
        </View>

        <View style={styles.card}>
          <Text style={styles.heading}>
            Your favourites · {total}
          </Text>
          <View style={styles.tiles}>
            {CONTENT_TYPES.map(c => (
              <View key={c.key} style={styles.tile}>
                <Text style={styles.tileNumber}>{counts[c.key]}</Text>
                <Text style={styles.tileLabel}>{c.label}</Text>
              </View>
            ))}
          </View>
          <Button
            title="View favourites"
            variant="ghost"
            onPress={() => navigation.navigate('Favourites')}
          />
        </View>

        <Button title="Log out" onPress={() => dispatch(logout())} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {flex: 1, backgroundColor: colors.background},
  content: {padding: spacing.lg, gap: spacing.lg},
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.xl,
    gap: spacing.md,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
    alignSelf: 'center',
  },
  initialAvatar: {alignItems: 'center', justifyContent: 'center'},
  initial: {...typography.title, fontSize: 40, color: colors.accent},
  name: {...typography.heading, color: colors.textPrimary, textAlign: 'center'},
  sub: {...typography.body, color: colors.textSecondary, textAlign: 'center'},
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: spacing.xs,
    backgroundColor: colors.accentSoft,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  badgeText: {...typography.caption, color: colors.accent},
  row: {flexDirection: 'row', alignItems: 'center', gap: spacing.md},
  rowText: {flex: 1},
  rowLabel: {...typography.caption, color: colors.textSecondary},
  rowValue: {...typography.body, color: colors.textPrimary},
  heading: {...typography.cardTitle, color: colors.textPrimary},
  tiles: {flexDirection: 'row', gap: spacing.sm},
  tile: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.input,
    paddingVertical: spacing.md,
  },
  tileNumber: {...typography.heading, color: colors.accent},
  tileLabel: {...typography.caption, color: colors.textSecondary},
});
