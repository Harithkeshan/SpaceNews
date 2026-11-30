import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {Button} from './Button';
import {Icon} from './Icon';
import {colors, spacing, typography} from '../theme';

type Props = {
  icon: React.ComponentProps<typeof Icon>['name'];
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
};

function StateView({icon, title, message, actionLabel, onAction}: Props) {
  return (
    <View style={styles.wrap}>
      <Icon name={icon} size={44} color={colors.accent} />
      <Text style={styles.title}>{title}</Text>
      {!!message && <Text style={styles.message}>{message}</Text>}
      {!!actionLabel && !!onAction && (
        <View style={styles.action}>
          <Button title={actionLabel} onPress={onAction} />
        </View>
      )}
    </View>
  );
}

export const EmptyState = (p: Omit<Props, 'icon'> & {icon?: Props['icon']}) => (
  <StateView icon="star" {...p} />
);

export const ErrorView = ({
  message = 'Something went wrong. Check your connection and try again.',
  onRetry,
}: {
  message?: string;
  onRetry: () => void;
}) => (
  <StateView
    icon="alert-triangle"
    title="Mission aborted"
    message={message}
    actionLabel="Retry"
    onAction={onRetry}
  />
);

const styles = StyleSheet.create({
  wrap: {alignItems: 'center', padding: spacing.xxl, gap: spacing.md},
  title: {...typography.heading, color: colors.textPrimary, textAlign: 'center'},
  message: {...typography.body, color: colors.textSecondary, textAlign: 'center'},
  action: {marginTop: spacing.md, alignSelf: 'stretch'},
});
