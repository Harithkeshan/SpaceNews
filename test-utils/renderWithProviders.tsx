import React from 'react';
import {render} from '@testing-library/react-native';
import {Provider} from 'react-redux';
import {configureStore} from '@reduxjs/toolkit';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import authReducer, {AuthState, initialAuthState} from '../src/features/auth/authSlice';
import favouritesReducer, {
  FavouritesState,
  initialFavouritesState,
} from '../src/features/favourites/favouritesSlice';
import {articlesApi} from '../src/features/articles/articlesApi';
import {fullTextApi} from '../src/features/articles/fullTextApi';
import {launchesApi} from '../src/features/launches/launchesApi';

type Preloaded = {
  auth?: Partial<AuthState>;
  favourites?: Partial<FavouritesState>;
};

// A real store like the app's, but fresh for every test and without the code
// that saves favourites to the phone.
function buildStore(preloaded: Preloaded) {
  return configureStore({
    reducer: {
      auth: authReducer,
      favourites: favouritesReducer,
      [articlesApi.reducerPath]: articlesApi.reducer,
      [launchesApi.reducerPath]: launchesApi.reducer,
      [fullTextApi.reducerPath]: fullTextApi.reducer,
    },
    middleware: getDefault =>
      getDefault().concat(
        articlesApi.middleware,
        launchesApi.middleware,
        fullTextApi.middleware,
      ),
    preloadedState: {
      auth: {...initialAuthState, ...preloaded.auth},
      favourites: {...initialFavouritesState, ...preloaded.favourites},
    },
  });
}

export type TestStore = ReturnType<typeof buildStore>;

// Every store a test creates. After each test their API caches are cleared,
// which also stops the cache timers that would keep Jest from exiting.
const created: TestStore[] = [];

export function makeStore(preloaded: Preloaded = {}): TestStore {
  const store = buildStore(preloaded);
  created.push(store);
  return store;
}

afterEach(() => {
  created.forEach(store => {
    store.dispatch(articlesApi.util.resetApiState());
    store.dispatch(launchesApi.util.resetApiState());
    store.dispatch(fullTextApi.util.resetApiState());
  });
  created.length = 0;
});

const METRICS = {
  frame: {x: 0, y: 0, width: 360, height: 780},
  insets: {top: 24, left: 0, right: 0, bottom: 0},
};

// Renders a component the way the app does: inside the Redux store and the
// safe-area provider. Returns the store so a test can read the state.
export function renderWithProviders(
  ui: React.ReactElement,
  {store = makeStore()}: {store?: TestStore} = {},
) {
  const Wrapper = ({children}: {children: React.ReactNode}) => (
    <Provider store={store}>
      <SafeAreaProvider initialMetrics={METRICS}>{children}</SafeAreaProvider>
    </Provider>
  );
  return {store, ...render(ui, {wrapper: Wrapper})};
}
