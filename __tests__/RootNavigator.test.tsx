import React from 'react';
import {fireEvent, screen, waitFor} from '@testing-library/react-native';
import {RootNavigator} from '../src/navigation/RootNavigator';
import {fakeNetwork} from '../test-utils/fakeNetwork';
import {makeStore, renderWithProviders} from '../test-utils/renderWithProviders';
import {resetKeychain} from '../test-utils/memoryKeychain';

jest.mock('react-native-keychain', () =>
  require('../test-utils/memoryKeychain').keychainMock,
);

const story = (id: number, title = `Story ${id}`) => ({
  id,
  title,
  url: `https://example.com/story-${id}`,
  image_url: 'https://example.com/photo.jpg',
  news_site: 'NASA',
  summary: `Summary ${id}`,
  published_at: '2026-01-01T00:00:00Z',
  authors: [],
});

const LIST = {
  count: 3,
  next: null,
  results: [story(1, 'Hero story'), story(2, 'Second story'), story(3, 'Third story')],
};

const demoLogin = {
  accessToken: 'server-token',
  id: 1,
  username: 'emilys',
  firstName: 'Emily',
};

// A fake internet with everything the app asks for in these tests.
const network = () =>
  fakeNetwork([
    [/auth\/login/, () => ({body: demoLogin})],
    [/launch\/upcoming/, () => ({body: {results: []}})],
    [/v4\/articles\/2\//, () => ({body: story(2, 'Second story in detail')})],
    [/v4\/articles\/\?/, () => ({body: LIST})],
    [/example\.com/, () => ({status: 403, html: 'Forbidden'})],
  ]);

const signedIn = () =>
  makeStore({
    auth: {
      status: 'signedIn',
      token: 'token',
      user: {id: 1, username: 'emilys', firstName: 'Emily'},
    },
  });

describe('RootNavigator', () => {
  beforeEach(() => {
    resetKeychain();
    network();
  });

  describe('before and after signing in', () => {
    it('shows the logo while it checks for a saved session', () => {
      renderWithProviders(<RootNavigator />, {store: makeStore()});
      expect(screen.getByLabelText('SpaceNews logo')).toBeOnTheScreen();
      expect(screen.queryByText('Mission Control')).not.toBeOnTheScreen();
    });

    it('shows only the sign-in screens to a user who is signed out', () => {
      renderWithProviders(<RootNavigator />, {
        store: makeStore({auth: {status: 'signedOut'}}),
      });

      expect(screen.getByText('Mission Control')).toBeOnTheScreen();
      expect(screen.queryByText('Favourites')).not.toBeOnTheScreen();
      expect(screen.queryByText('Profile')).not.toBeOnTheScreen();
    });

    it('moves between log in and sign up', async () => {
      renderWithProviders(<RootNavigator />, {
        store: makeStore({auth: {status: 'signedOut'}}),
      });

      fireEvent.press(screen.getByText('Create an account'));
      expect(await screen.findByText('Join the crew')).toBeOnTheScreen();

      fireEvent.press(screen.getByText('Back to log in'));
      expect(await screen.findByText('Mission Control')).toBeOnTheScreen();
    });

    it('takes the user to Home after a successful login and shows their name', async () => {
      renderWithProviders(<RootNavigator />, {
        store: makeStore({auth: {status: 'signedOut'}}),
      });

      fireEvent.changeText(screen.getByLabelText('Username'), 'emilys');
      fireEvent.changeText(screen.getByLabelText('Password'), 'emilyspass');
      fireEvent.press(screen.getByText('Log in'));

      expect(await screen.findByText('Hello, Emily')).toBeOnTheScreen();
      expect(screen.getByText('Hero story')).toBeOnTheScreen();
      expect(screen.queryByText('Mission Control')).not.toBeOnTheScreen();
    });

    it('goes straight to Home when a saved session was found', async () => {
      renderWithProviders(<RootNavigator />, {store: signedIn()});
      expect(await screen.findByText('Hello, Emily')).toBeOnTheScreen();
    });
  });

  describe('the tabs', () => {
    it('has Home, Favourites and Profile tabs, starting on Home', async () => {
      renderWithProviders(<RootNavigator />, {store: signedIn()});
      await screen.findByText('Hello, Emily');

      expect(screen.getByText('Home')).toBeOnTheScreen();
      expect(screen.getByText('Favourites')).toBeOnTheScreen();
      expect(screen.getByText('Profile')).toBeOnTheScreen();
    });

    it('switches to the Favourites and Profile tabs', async () => {
      renderWithProviders(<RootNavigator />, {store: signedIn()});
      await screen.findByText('Hello, Emily');

      fireEvent.press(screen.getByText('Favourites'));
      expect(await screen.findByText('No stars saved yet')).toBeOnTheScreen();

      fireEvent.press(screen.getByText('Profile'));
      expect(await screen.findByText('Log out')).toBeOnTheScreen();
      expect(screen.getByText('@emilys · Demo crew')).toBeOnTheScreen();
    });

    it('goes back to the login screen when the user logs out', async () => {
      const store = signedIn();
      renderWithProviders(<RootNavigator />, {store});
      await screen.findByText('Hello, Emily');
      fireEvent.press(screen.getByText('Profile'));

      fireEvent.press(await screen.findByText('Log out'));

      expect(await screen.findByText('Mission Control')).toBeOnTheScreen();
      await waitFor(() => expect(store.getState().auth.status).toBe('signedOut'));
      expect(screen.queryByText('Hello, Emily')).not.toBeOnTheScreen();
    });
  });

  describe('Home to Details', () => {
    it('opens a story from Home, loads it by its id, and returns with the back arrow', async () => {
      renderWithProviders(<RootNavigator />, {store: signedIn()});
      await screen.findByText('Hello, Emily');

      fireEvent.press(screen.getByTestId('card-2'));
      expect(await screen.findByText('Second story in detail')).toBeOnTheScreen();

      fireEvent.press(screen.getByLabelText('Go back'));
      await waitFor(() =>
        expect(screen.queryByText('Second story in detail')).not.toBeOnTheScreen(),
      );
      expect(screen.getByText('Hello, Emily')).toBeOnTheScreen();
    });

    it('shows a story saved from Details in the Favourites tab', async () => {
      renderWithProviders(<RootNavigator />, {store: signedIn()});
      await screen.findByText('Hello, Emily');

      fireEvent.press(screen.getByTestId('card-2'));
      await screen.findByText('Second story in detail');
      fireEvent.press(screen.getByLabelText('Add to favourites'));
      fireEvent.press(screen.getByLabelText('Go back'));

      fireEvent.press(await screen.findByText('Favourites'));
      expect(await screen.findByText('Second story in detail')).toBeOnTheScreen();
    });
  });
});
