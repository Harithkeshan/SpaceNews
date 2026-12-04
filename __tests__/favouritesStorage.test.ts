import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  loadFavourites,
  saveFavourites,
} from '../src/features/favourites/favouritesStorage';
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
  summary: 'A summary.',
});

describe('favourites storage', () => {
  beforeEach(() => {
    getItem.mockReset().mockResolvedValue(null);
    setItem.mockReset().mockResolvedValue(undefined);
  });

  it('writes every favourite as JSON under one key', async () => {
    const items = {'articles:1': item(1), 'articles:2': item(2)};
    await saveFavourites(items);

    expect(setItem).toHaveBeenCalledTimes(1);
    const [key, value] = setItem.mock.calls[0];
    expect(key).toBe('spacenews.favourites.v1');
    expect(JSON.parse(value)).toEqual(items);
  });

  it('gives back exactly what was saved, as after restarting the app', async () => {
    const items = {
      'articles:1': item(1),
      'blogs:9': {...item(9), type: 'blogs' as const},
    };
    await saveFavourites(items);
    getItem.mockResolvedValue(setItem.mock.calls[0][1]);

    expect(await loadFavourites()).toEqual(items);
    expect(getItem).toHaveBeenCalledWith('spacenews.favourites.v1');
  });

  it('starts with no favourites when nothing was saved yet', async () => {
    expect(await loadFavourites()).toEqual({});
  });

  it('starts with no favourites, instead of crashing, when the saved data is damaged', async () => {
    getItem.mockResolvedValue('{this is not json');
    expect(await loadFavourites()).toEqual({});
  });

  it('starts with no favourites when the phone storage cannot be read', async () => {
    getItem.mockRejectedValue(new Error('disk error'));
    expect(await loadFavourites()).toEqual({});
  });
});
