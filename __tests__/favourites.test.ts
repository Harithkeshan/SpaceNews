import reducer, {
  hydrate,
  initialFavouritesState,
  toggleFavourite,
} from '../src/features/favourites/favouritesSlice';
import type {FavouriteItem} from '../src/features/articles/types';

const item: FavouriteItem = {
  id: 7,
  type: 'articles',
  title: 'Starship flies',
  image_url: 'x',
  news_site: 'SpaceNews',
  published_at: '2026-01-01T00:00:00Z',
  summary: 's',
};

describe('favouritesSlice', () => {
  it('adds then removes a favourite on toggle', () => {
    const added = reducer(initialFavouritesState, toggleFavourite(item));
    expect(Object.keys(added.items)).toEqual(['articles:7']);
    const removed = reducer(added, toggleFavourite(item));
    expect(removed.items).toEqual({});
  });
  it('keeps same id in different content types apart', () => {
    let s = reducer(initialFavouritesState, toggleFavourite(item));
    s = reducer(s, toggleFavourite({...item, type: 'blogs'}));
    expect(Object.keys(s.items).sort()).toEqual(['articles:7', 'blogs:7']);
  });
  it('hydrates saved items and marks the state as loaded', () => {
    const s = reducer(initialFavouritesState, hydrate({'articles:7': item}));
    expect(s.hydrated).toBe(true);
    expect(s.items['articles:7'].title).toBe('Starship flies');
  });
});
