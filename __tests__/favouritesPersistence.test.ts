import AsyncStorage from '@react-native-async-storage/async-storage';
import {store} from '../src/app/store';
import {clearError} from '../src/features/auth/authSlice';
import {hydrate, toggleFavourite} from '../src/features/favourites/favouritesSlice';
import {loadFavourites} from '../src/features/favourites/favouritesStorage';
import type {FavouriteItem} from '../src/features/articles/types';

const getItem = AsyncStorage.getItem as jest.Mock;
const setItem = AsyncStorage.setItem as jest.Mock;

const item = (id: number): FavouriteItem => ({
  id,
  type: 'articles',
  title: `Story ${id}`,
  image_url: 'https://example.com/photo.jpg',
  news_site: 'NASA',
  published_at: '2026-01-01T00:00:00Z',
  summary: '',
});

const lastWrite = (): string => setItem.mock.calls[setItem.mock.calls.length - 1][1];
const lastSaved = () => JSON.parse(lastWrite());

// These tests share the app's real store, so they run in order, like the
// life of the app: start, load saved favourites, change them, restart.
describe('favourites are saved to the phone by the store', () => {
  beforeAll(() => {
    setItem.mockReset().mockResolvedValue(undefined);
  });

  it('does not write anything until the saved favourites have been loaded', () => {
    // Writing too early would replace what is on the phone with an empty list.
    store.dispatch(toggleFavourite(item(1)));
    store.dispatch(toggleFavourite(item(1)));
    expect(setItem).not.toHaveBeenCalled();
  });

  it('saves the list when the loaded favourites arrive', () => {
    store.dispatch(hydrate({'articles:5': item(5)}));
    expect(store.getState().favourites.hydrated).toBe(true);
    expect(Object.keys(lastSaved())).toEqual(['articles:5']);
  });

  it('saves again whenever a favourite is added or removed', () => {
    store.dispatch(toggleFavourite(item(6)));
    expect(Object.keys(lastSaved())).toEqual(['articles:5', 'articles:6']);

    store.dispatch(toggleFavourite(item(5)));
    expect(Object.keys(lastSaved())).toEqual(['articles:6']);
  });

  it('does not write for changes that have nothing to do with favourites', () => {
    const writes = setItem.mock.calls.length;
    store.dispatch(clearError());
    expect(setItem).toHaveBeenCalledTimes(writes);
  });

  it('brings the favourites back after a restart', async () => {
    getItem.mockResolvedValue(lastWrite());
    const afterRestart = await loadFavourites();
    expect(Object.keys(afterRestart)).toEqual(['articles:6']);
    expect(afterRestart['articles:6']).toMatchObject({id: 6, title: 'Story 6'});
  });
});
