import {configureStore} from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import favouritesReducer from '../features/favourites/favouritesSlice';
import {articlesApi} from '../features/articles/articlesApi';
import {fullTextApi} from '../features/articles/fullTextApi';
import {launchesApi} from '../features/launches/launchesApi';
import {saveFavourites} from '../features/favourites/favouritesStorage';

export const store = configureStore({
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
});

// Persist favourites whenever they change (after the first load from disk).
let lastItems = store.getState().favourites.items;
store.subscribe(() => {
  const {items, hydrated} = store.getState().favourites;
  if (hydrated && items !== lastItems) {
    lastItems = items;
    saveFavourites(items).catch(() => {});
  } else if (!hydrated) {
    lastItems = items;
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
