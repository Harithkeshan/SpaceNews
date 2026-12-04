import React from 'react';
import {fireEvent, screen, within} from '@testing-library/react-native';
import {FavouritesScreen} from '../src/features/favourites/screens/FavouritesScreen';
import {makeStore, renderWithProviders} from '../test-utils/renderWithProviders';
import type {FavouriteItem} from '../src/features/articles/types';

const mockNavigate = jest.fn();
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({navigate: mockNavigate}),
  useIsFocused: () => true,
}));

const saved = (id: number, type: FavouriteItem['type'] = 'articles'): FavouriteItem => ({
  id,
  type,
  title: `Saved story ${id}`,
  image_url: 'https://example.com/photo.jpg',
  news_site: 'NASA',
  published_at: '2026-01-01T00:00:00Z',
  summary: `Summary of saved story ${id}`,
});

const withFavourites = (...items: FavouriteItem[]) =>
  makeStore({
    favourites: {
      items: Object.fromEntries(items.map(i => [`${i.type}:${i.id}`, i])),
      hydrated: true,
    },
  });

describe('FavouritesScreen', () => {
  beforeEach(() => mockNavigate.mockClear());

  it('invites the user to save a story when there are none', () => {
    renderWithProviders(<FavouritesScreen />);
    expect(screen.getByText('Favourites')).toBeOnTheScreen();
    expect(screen.getByText('No stars saved yet')).toBeOnTheScreen();
    expect(screen.getByText('Tap the heart on any story to keep it here.')).toBeOnTheScreen();
  });

  it('lists every saved story with its description, all marked as saved', () => {
    renderWithProviders(<FavouritesScreen />, {
      store: withFavourites(saved(1), saved(2, 'blogs'), saved(3, 'reports')),
    });

    ['Saved story 1', 'Saved story 2', 'Saved story 3'].forEach(title =>
      expect(screen.getByText(title)).toBeOnTheScreen(),
    );
    expect(screen.getByText('Summary of saved story 2')).toBeOnTheScreen();
    expect(screen.getAllByLabelText('Remove from favourites')).toHaveLength(3);
    expect(screen.queryByText('No stars saved yet')).not.toBeOnTheScreen();
  });

  it('opens Details with the right kind and id, even for blogs and reports', () => {
    renderWithProviders(<FavouritesScreen />, {
      store: withFavourites(saved(7), saved(8, 'blogs')),
    });

    fireEvent.press(screen.getByTestId('card-8'));
    expect(mockNavigate).toHaveBeenLastCalledWith('Details', {type: 'blogs', id: 8});

    fireEvent.press(screen.getByTestId('card-7'));
    expect(mockNavigate).toHaveBeenLastCalledWith('Details', {type: 'articles', id: 7});
  });

  it('removes a story with its heart, and shows the empty message after the last one', () => {
    const {store} = renderWithProviders(<FavouritesScreen />, {
      store: withFavourites(saved(1), saved(2)),
    });

    fireEvent.press(within(screen.getByTestId('card-1')).getByLabelText('Remove from favourites'));
    expect(screen.queryByText('Saved story 1')).not.toBeOnTheScreen();
    expect(screen.getByText('Saved story 2')).toBeOnTheScreen();
    expect(Object.keys(store.getState().favourites.items)).toEqual(['articles:2']);
    expect(mockNavigate).not.toHaveBeenCalled();

    fireEvent.press(within(screen.getByTestId('card-2')).getByLabelText('Remove from favourites'));
    expect(screen.getByText('No stars saved yet')).toBeOnTheScreen();
    expect(store.getState().favourites.items).toEqual({});
  });

  it('does not build a new list on every state change, which would redraw it for nothing', () => {
    // Redux warns when a selector gives a different result for the same state.
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    renderWithProviders(<FavouritesScreen />, {store: withFavourites(saved(1), saved(2))});

    const selectorWarnings = warn.mock.calls.filter(([message]) =>
      String(message).includes('different result'),
    );
    expect(selectorWarnings).toHaveLength(0);
    warn.mockRestore();
  });

  it('keeps a blog and an article with the same id apart', () => {
    const {store} = renderWithProviders(<FavouritesScreen />, {
      store: withFavourites(saved(5, 'articles'), {...saved(5, 'blogs'), title: 'Blog five'}),
    });
    expect(screen.getByText('Saved story 5')).toBeOnTheScreen();
    expect(screen.getByText('Blog five')).toBeOnTheScreen();

    // Both cards have the id 5; the article was saved first, the blog second.
    const [, blogCard] = screen.getAllByTestId('card-5');
    fireEvent.press(within(blogCard).getByLabelText('Remove from favourites'));
    expect(Object.keys(store.getState().favourites.items)).toEqual(['articles:5']);
  });
});
