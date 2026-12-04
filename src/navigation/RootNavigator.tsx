import React from 'react';
import {ActivityIndicator, StyleSheet, View} from 'react-native';
import {NavigationContainer, DefaultTheme} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {useAppSelector} from '../app/hooks';
import {LoginScreen} from '../features/auth/screens/LoginScreen';
import {RegisterScreen} from '../features/auth/screens/RegisterScreen';
import {ProfileScreen} from '../features/auth/screens/ProfileScreen';
import {HomeScreen} from '../features/articles/screens/HomeScreen';
import {DetailsScreen} from '../features/articles/screens/DetailsScreen';
import {ReaderScreen} from '../features/articles/screens/ReaderScreen';
import {FavouritesScreen} from '../features/favourites/screens/FavouritesScreen';
import {Icon} from '../shared/components/Icon';
import {Logo} from '../shared/components/Logo';
import {Starfield} from '../shared/components/Starfield';
import {colors, fonts} from '../shared/theme';
import type {RootStackParamList, TabParamList} from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

const navTheme = {
  ...DefaultTheme,
  dark: true,
  colors: {
    ...DefaultTheme.colors,
    background: colors.background,
    card: colors.surface,
    text: colors.textPrimary,
    border: colors.border,
    primary: colors.accent,
  },
};

const TAB_ICONS = {Home: 'home', Favourites: 'heart', Profile: 'user'} as const;

type IconProps = {color: string; size: number};
const makeTabIcon =
  (name: keyof typeof TAB_ICONS) =>
  ({color, size}: IconProps) => (
    <Icon name={TAB_ICONS[name]} size={size} color={color} />
  );
const tabIcons = {
  Home: makeTabIcon('Home'),
  Favourites: makeTabIcon('Favourites'),
  Profile: makeTabIcon('Profile'),
};

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({route}) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarLabelStyle: {fontFamily: fonts.medium},
        tabBarStyle: {backgroundColor: colors.surface, borderTopColor: colors.border},
        tabBarIcon: tabIcons[route.name],
      })}>
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Favourites" component={FavouritesScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export function RootNavigator() {
  const status = useAppSelector(s => s.auth.status);

  if (status === 'checking') {
    return (
      <View style={styles.splash}>
        <Starfield />
        <Logo size={140} float />
        <ActivityIndicator color={colors.accent} style={styles.spinner} />
      </View>
    );
  }

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator screenOptions={{headerShown: false}}>
        {status === 'signedIn' ? (
          <>
            <Stack.Screen name="Tabs" component={MainTabs} />
            <Stack.Screen name="Details" component={DetailsScreen} />
            <Stack.Screen name="Reader" component={ReaderScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spinner: {marginTop: 24},
});
