import AsyncStorage from '@react-native-async-storage/async-storage';
import type {FavouriteItem} from '../articles/types';

const KEY = 'spacenews.favourites.v1';

export async function loadFavourites(): Promise<Record<string, FavouriteItem>> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Record<string, FavouriteItem>) : {};
  } catch {
    return {};
  }
}

export async function saveFavourites(
  items: Record<string, FavouriteItem>,
): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(items));
}
