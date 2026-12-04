import React from 'react';
import {fireEvent, screen, waitFor, within} from '@testing-library/react-native';
import {ProfileScreen} from '../src/features/auth/screens/ProfileScreen';
import {makeStore, renderWithProviders} from '../test-utils/renderWithProviders';
import {formatDate} from '../src/shared/format';
import type {FavouriteItem} from '../src/features/articles/types';
import type {User} from '../src/features/auth/authApi';

const mockNavigate = jest.fn();
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({navigate: mockNavigate}),
  useIsFocused: () => true,
}));

const demoUser: User = {
  id: 1,
  username: 'emilys',
  firstName: 'Emily',
  lastName: 'Johnson',
  email: 'emily@x.dummyjson.com',
  source: 'demo',
};

const createdAt = new Date().toISOString();
const localUser: User = {
  id: 2,
  username: 'ada',
  firstName: 'Ada',
  email: 'ada@example.com',
  createdAt,
  source: 'local',
};

const fav = (
  id: number,
  site = 'NASA',
  type: FavouriteItem['type'] = 'articles',
): FavouriteItem => ({
  id,
  type,
  title: `Story ${id}`,
  image_url: 'https://example.com/photo.jpg',
  news_site: site,
  published_at: '2026-01-01T00:00:00Z',
  summary: '',
});

const storeFor = (user: User, ...items: FavouriteItem[]) =>
  makeStore({
    auth: {status: 'signedIn', user, token: 'token'},
    favourites: {
      items: Object.fromEntries(items.map(i => [`${i.type}:${i.id}`, i])),
      hydrated: true,
    },
  });

// The number or name shown in one of the stats tiles ("Saved", "Sources"...).
const tile = (label: string) =>
  within(screen.getByTestId(`stat-${label.toLowerCase().replace(/\s+/g, '-')}`));

describe('ProfileScreen', () => {
  beforeEach(() => mockNavigate.mockClear());

  describe('who is signed in', () => {
    it('shows a demo account with its email and where it is stored', () => {
      renderWithProviders(<ProfileScreen />, {store: storeFor(demoUser)});

      expect(screen.getByText('Emily Johnson')).toBeOnTheScreen();
      expect(screen.getByText('@emilys · Demo crew')).toBeOnTheScreen();
      expect(screen.getByText('emily@x.dummyjson.com')).toBeOnTheScreen();
      expect(screen.getByText('Demo account')).toBeOnTheScreen();
      expect(screen.getByText('DummyJSON demo server')).toBeOnTheScreen();
      expect(screen.queryByText('Member since')).not.toBeOnTheScreen();
    });

    it('shows an account created in the app with its day in orbit and join date', () => {
      renderWithProviders(<ProfileScreen />, {store: storeFor(localUser)});

      expect(screen.getByText('Ada')).toBeOnTheScreen();
      expect(screen.getByText('@ada · Day 1 in orbit')).toBeOnTheScreen();
      expect(screen.getByText('Account on this phone')).toBeOnTheScreen();
      expect(screen.getByText('Stored only on this phone')).toBeOnTheScreen();
      expect(screen.getByText('Member since')).toBeOnTheScreen();
      expect(screen.getByText(formatDate(createdAt)!)).toBeOnTheScreen();
    });

    it('uses the first letter of the name when there is no photo', () => {
      renderWithProviders(<ProfileScreen />, {store: storeFor(localUser)});
      expect(screen.getByText('A')).toBeOnTheScreen();
    });
  });

  describe('favourite stats', () => {
    it('counts saved stories, sources and the top source, with a split by kind', () => {
      renderWithProviders(<ProfileScreen />, {
        store: storeFor(
          demoUser,
          fav(1, 'NASA'),
          fav(2, 'ESA'),
          fav(3, 'NASA'),
          fav(4, 'NASA', 'blogs'),
        ),
      });

      expect(tile('Saved').getByText('4')).toBeOnTheScreen();
      expect(tile('Sources').getByText('2')).toBeOnTheScreen();
      expect(tile('Top source').getByText('NASA')).toBeOnTheScreen();
      expect(screen.getByText('Articles 3')).toBeOnTheScreen();
      expect(screen.getByText('Blogs 1')).toBeOnTheScreen();
      expect(screen.getByText('Reports 0')).toBeOnTheScreen();
    });

    it('shows zeros and a hint when nothing is saved yet', () => {
      renderWithProviders(<ProfileScreen />, {store: storeFor(demoUser)});

      expect(tile('Saved').getByText('0')).toBeOnTheScreen();
      expect(tile('Sources').getByText('0')).toBeOnTheScreen();
      expect(tile('Top source').getByText('—')).toBeOnTheScreen();
      expect(screen.queryByText(/^Articles \d/)).not.toBeOnTheScreen();
      expect(screen.getByText('Stories you save will show up here.')).toBeOnTheScreen();
    });
  });

  describe('recently saved', () => {
    const eight = Array.from({length: 8}, (_, i) => fav(i + 1));

    it('shows the six newest saved stories, newest first', () => {
      renderWithProviders(<ProfileScreen />, {store: storeFor(demoUser, ...eight)});

      const shown = screen
        .getAllByLabelText(/^Open Story \d/)
        .map(el => el.props.accessibilityLabel);
      expect(shown).toEqual([8, 7, 6, 5, 4, 3].map(n => `Open Story ${n}`));
      expect(screen.queryByLabelText('Open Story 2')).not.toBeOnTheScreen();
    });

    it('opens a story in Details when its thumbnail is tapped', () => {
      renderWithProviders(<ProfileScreen />, {
        store: storeFor(demoUser, fav(1), fav(2, 'ESA', 'blogs')),
      });

      fireEvent.press(screen.getByLabelText('Open Story 2'));
      expect(mockNavigate).toHaveBeenCalledWith('Details', {type: 'blogs', id: 2});
    });
  });

  it('logs out and clears the session', async () => {
    const store = storeFor(demoUser, fav(1));
    renderWithProviders(<ProfileScreen />, {store});

    fireEvent.press(screen.getByText('Log out'));

    await waitFor(() => expect(store.getState().auth.status).toBe('signedOut'));
    expect(store.getState().auth.user).toBeNull();
    expect(store.getState().auth.token).toBeNull();
  });

  it('shows nothing when nobody is signed in', () => {
    renderWithProviders(<ProfileScreen />, {store: makeStore()});
    expect(screen.queryByText('Log out')).not.toBeOnTheScreen();
  });
});
