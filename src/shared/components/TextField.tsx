import React from 'react';
import {StyleSheet, Text, TextInput, TextInputProps, View} from 'react-native';
import {colors, fonts, radius, sizes, spacing, typography} from '../theme';

type Props = TextInputProps & {label: string; error?: string};

export function TextField({label, error, ...inputProps}: Props) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.textSecondary}
        autoCapitalize="none"
        autoCorrect={false}
        {...inputProps}
        style={[styles.input, !!error && {borderColor: colors.error}]}
      />
      {!!error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {marginBottom: spacing.lg},
  label: {...typography.caption, color: colors.textSecondary, marginBottom: 6},
  input: {
    minHeight: sizes.minTouch + 4,
    backgroundColor: colors.surface,
    borderRadius: radius.input,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
    color: colors.textPrimary,
    fontFamily: fonts.regular,
    fontSize: 16,
  },
  error: {...typography.caption, color: colors.error, marginTop: 6},
});
