import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {Icon} from './Icon';
import {colors, spacing, typography} from '../theme';

type Props = {
  icon: React.ComponentProps<typeof Icon>['name'];
  label: string;
  value: string;
};

// An icon with a small label above a value, e.g. "Email / me@example.com".
export function InfoRow({icon, label, value}: Props) {
  return (
    <View style={styles.row}>
      <Icon name={icon} size={20} color={colors.accent} />
      <View style={styles.text}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {flexDirection: 'row', alignItems: 'center', gap: spacing.md},
  text: {flex: 1},
  label: {...typography.caption, color: colors.textSecondary},
  value: {...typography.body, color: colors.textPrimary},
});
