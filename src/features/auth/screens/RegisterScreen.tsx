import React, {useEffect} from 'react';
import {KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Controller, useForm} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useAppDispatch, useAppSelector} from '../../../app/hooks';
import {clearError, register} from '../authSlice';
import {RegisterForm, registerSchema} from '../validation';
import {Button} from '../../../shared/components/Button';
import {Logo} from '../../../shared/components/Logo';
import {Starfield} from '../../../shared/components/Starfield';
import {TextField} from '../../../shared/components/TextField';
import {colors, spacing, typography} from '../../../shared/theme';
import type {RootStackParamList} from '../../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Register'>;

const FIELDS: {name: keyof RegisterForm; label: string; secure?: boolean}[] = [
  {name: 'firstName', label: 'First name'},
  {name: 'username', label: 'Username'},
  {name: 'email', label: 'Email'},
  {name: 'password', label: 'Password', secure: true},
  {name: 'confirmPassword', label: 'Confirm password', secure: true},
];

export function RegisterScreen({navigation}: Props) {
  const dispatch = useAppDispatch();
  const {loading, error} = useAppSelector(s => s.auth);
  const {control, handleSubmit, formState} = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {firstName: '', username: '', email: '', password: '', confirmPassword: ''},
  });

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  const onSubmit = async (v: RegisterForm) => {
    const result = await dispatch(register(v));
    if (register.fulfilled.match(result)) {
      // Registration is simulated: send the user to the login screen.
      navigation.navigate('Login', {registered: true});
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      <Starfield />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.logo}>
            <Logo size={72} />
          </View>
          <Text style={styles.title}>Join the crew</Text>
          {FIELDS.map(f => (
            <Controller
              key={f.name}
              control={control}
              name={f.name}
              render={({field}) => (
                <TextField
                  label={f.label}
                  secureTextEntry={f.secure}
                  keyboardType={f.name === 'email' ? 'email-address' : 'default'}
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  error={formState.errors[f.name]?.message}
                />
              )}
            />
          ))}
          {!!error && <Text style={styles.error}>{error}</Text>}
          <Button title="Sign up" loading={loading} onPress={handleSubmit(onSubmit)} />
          <Button title="Back to log in" variant="ghost" onPress={() => navigation.navigate('Login')} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1},
  screen: {flex: 1, backgroundColor: colors.background},
  content: {padding: spacing.xl, flexGrow: 1, justifyContent: 'center'},
  logo: {alignItems: 'center', marginBottom: spacing.md},
  title: {...typography.title, color: colors.textPrimary, marginBottom: spacing.xl},
  error: {...typography.body, color: colors.error, marginBottom: spacing.md},
});
