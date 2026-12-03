import React, {useEffect} from 'react';
import {KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Controller, useForm} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useAppDispatch, useAppSelector} from '../../../app/hooks';
import {clearError, login} from '../authSlice';
import {LoginForm, loginSchema} from '../validation';
import {Button} from '../../../shared/components/Button';
import {Logo} from '../../../shared/components/Logo';
import {Starfield} from '../../../shared/components/Starfield';
import {TextField} from '../../../shared/components/TextField';
import {colors, spacing, typography} from '../../../shared/theme';
import type {RootStackParamList} from '../../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export function LoginScreen({navigation, route}: Props) {
  const dispatch = useAppDispatch();
  const justRegistered = !!route.params?.registered;
  const {loading, error} = useAppSelector(s => s.auth);
  const {control, handleSubmit, formState} = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {username: '', password: ''},
  });

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  return (
    <SafeAreaView style={styles.screen}>
      <Starfield />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.logo}>
            <Logo size={120} float />
          </View>
          <Text style={styles.title}>Mission Control</Text>
          <Text style={styles.sub}>Sign in to explore the latest in space.</Text>
          {justRegistered && (
            <Text style={styles.notice}>
              Account created. Log in with your new username and password.
            </Text>
          )}

          <Controller
            control={control}
            name="username"
            render={({field}) => (
              <TextField
                label="Username"
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                error={formState.errors.username?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="password"
            render={({field}) => (
              <TextField
                label="Password"
                secureTextEntry
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                error={formState.errors.password?.message}
              />
            )}
          />
          {!!error && <Text style={styles.error}>{error}</Text>}
          <Button
            title="Log in"
            loading={loading}
            onPress={handleSubmit(v => dispatch(login(v)))}
          />
          <View style={styles.gap} />
          <Button title="Create an account" variant="ghost" onPress={() => navigation.navigate('Register')} />
          <Text style={styles.hint}>Demo account: emilys / emilyspass</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1},
  screen: {flex: 1, backgroundColor: colors.background},
  content: {padding: spacing.xl, justifyContent: 'center', flexGrow: 1},
  logo: {alignItems: 'center', marginBottom: spacing.lg},
  title: {...typography.title, fontSize: 34, color: colors.textPrimary},
  sub: {...typography.body, color: colors.textSecondary, marginBottom: spacing.xxl},
  error: {...typography.body, color: colors.error, marginBottom: spacing.md},
  notice: {...typography.body, color: colors.accent, marginBottom: spacing.lg},
  gap: {height: spacing.sm},
  hint: {...typography.caption, color: colors.textSecondary, textAlign: 'center', marginTop: spacing.lg},
});
