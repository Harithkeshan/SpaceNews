import {PayloadAction, createSlice} from '@reduxjs/toolkit';
import {FavouriteItem, favouriteKey} from '../articles/types';

export type FavouritesState = {
  items: Record<string, FavouriteItem>;
  hydrated: boolean;
};

export const initialFavouritesState: FavouritesState = {
  items: {},
  hydrated: false,
};

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState: initialFavouritesState,
  reducers: {
    hydrate(state, {payload}: PayloadAction<Record<string, FavouriteItem>>) {
      state.items = payload;
      state.hydrated = true;
    },
    toggleFavourite(state, {payload}: PayloadAction<FavouriteItem>) {
      const key = favouriteKey(payload.type, payload.id);
      if (state.items[key]) {
        delete state.items[key];
      } else {
        state.items[key] = payload;
      }
    },
  },
});

export const {hydrate, toggleFavourite} = favouritesSlice.actions;
export default favouritesSlice.reducer;
