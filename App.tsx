import React, {useEffect} from 'react';
import {StatusBar} from 'react-native';
import {Provider} from 'react-redux';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {store} from './src/app/store';
import {restoreSession} from './src/features/auth/authSlice';
import {hydrate} from './src/features/favourites/favouritesSlice';
import {loadFavourites} from './src/features/favourites/favouritesStorage';
import {RootNavigator} from './src/navigation/RootNavigator';

export default function App() {
  useEffect(() => {
    store.dispatch(restoreSession());
    loadFavourites().then(items => store.dispatch(hydrate(items)));
  }, []);

  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <StatusBar barStyle="light-content" />
        <RootNavigator />
      </SafeAreaProvider>
    </Provider>
  );
}
