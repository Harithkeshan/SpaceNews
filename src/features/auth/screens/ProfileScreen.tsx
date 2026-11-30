import React from 'react';
import {Image, StyleSheet, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useAppDispatch, useAppSelector} from '../../../app/hooks';
import {logout} from '../authSlice';
import {Button} from '../../../shared/components/Button';
import {Icon} from '../../../shared/components/Icon';
import {colors, radius, spacing, typography} from '../../../shared/theme';

export function ProfileScreen() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(s => s.auth.user);
  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <View style={styles.card}>
        {user?.image ? (
          <Image source={{uri: user.image}} style={styles.avatar} />
        ) : (
          <Icon name="user" size={48} color={colors.accent} />
        )}
        <Text style={styles.name}>{user?.firstName}</Text>
        <Text style={styles.sub}>@{user?.username}</Text>
      </View>
      <View style={styles.pad}>
        <Button title="Log out" onPress={() => dispatch(logout())} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {flex: 1, backgroundColor: colors.background, padding: spacing.lg},
  card: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.xl,
    gap: spacing.sm,
  },
  avatar: {width: 88, height: 88, borderRadius: radius.pill, backgroundColor: colors.surfaceAlt},
  name: {...typography.heading, color: colors.textPrimary},
  sub: {...typography.body, color: colors.textSecondary},
  pad: {marginTop: spacing.xl},
});
