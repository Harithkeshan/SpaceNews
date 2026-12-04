import React from 'react';
import {FlatList} from 'react-native';
import {act, fireEvent, screen, waitFor, within} from '@testing-library/react-native';
import {HomeScreen} from '../src/features/articles/screens/HomeScreen';
import {deferred, fakeNetwork, requested} from '../test-utils/fakeNetwork';
import {makeStore, renderWithProviders} from '../test-utils/renderWithProviders';

const mockNavigate = jest.fn();
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({navigate: mockNavigate}),
  useIsFocused: () => true,
}));

const story = (id: number) => ({
  id,
  title: `Story ${id}`,
  url: `https://example.com/${id}`,
  image_url: 'https://example.com/photo.jpg',
  news_site: 'NASA',
  summary: `Summary of story ${id}`,
  published_at: '2026-01-01T00:00:00Z',
});

const range = (from: number, to: number) =>
  Array.from({length: to - from + 1}, (_, i) => from + i);

const page = (ids: number[], hasNext = true) => ({
  body: {count: 99, next: hasNext ? 'next' : null, results: ids.map(story)},
});

const NO_LAUNCH = [/launch\/upcoming/, () => ({body: {results: []}})] as [
  RegExp,
  () => {body: unknown},
];

// The stories the list is showing, without the hero card at the top. The list
// only draws what fits on screen, so its data is checked instead of every row.
const listIds = (): number[] =>
  screen.UNSAFE_getByType(FlatList).props.data.map((s: {id: number}) => s.id);

const renderHome = (store = makeStore({auth: {user: {id: 1, username: 'emilys', firstName: 'Emily'}}})) =>
  renderWithProviders(<HomeScreen />, {store});

describe('HomeScreen', () => {
  beforeEach(() => mockNavigate.mockClear());

  it('greets the signed-in user by first name', async () => {
    fakeNetwork([NO_LAUNCH, [/articles\//, () => page(range(1, 10))]]);
    renderHome();
    // The greeting is part of the list header, so it appears with the stories.
    await screen.findByTestId('hero-card');
    expect(screen.getByText('Hello, Emily')).toBeOnTheScreen();
  });

  it('shows loading placeholders first, then the stories', async () => {
    const pending = deferred<ReturnType<typeof page>>();
    fakeNetwork([NO_LAUNCH, [/articles\//, () => pending.promise]]);
    renderHome();

    expect(screen.getAllByTestId('skeleton-card').length).toBeGreaterThan(0);
    expect(screen.queryByTestId('hero-card')).not.toBeOnTheScreen();

    pending.resolve(page(range(1, 10)));
    expect(await screen.findByTestId('hero-card')).toBeOnTheScreen();
    expect(screen.queryByTestId('skeleton-card')).not.toBeOnTheScreen();
  });

  it('shows the first story as the big hero card and the rest as cards, with none repeated', async () => {
    fakeNetwork([NO_LAUNCH, [/articles\//, () => page(range(1, 10))]]);
    renderHome();

    const hero = await screen.findByTestId('hero-card');
    expect(within(hero).getByText('Story 1')).toBeOnTheScreen();
    expect(listIds()).toEqual(range(2, 10));
    expect(screen.getByTestId('card-2')).toBeOnTheScreen();
    expect(screen.queryByTestId('card-1')).not.toBeOnTheScreen();
  });

  it('shows an error with a Retry button, and the stories after a successful retry', async () => {
    fakeNetwork([NO_LAUNCH, [/articles\//, () => ({status: 500, body: {}})]]);
    renderHome();

    expect(await screen.findByText('Mission aborted')).toBeOnTheScreen();
    expect(screen.queryByTestId('hero-card')).not.toBeOnTheScreen();

    fakeNetwork([NO_LAUNCH, [/articles\//, () => page(range(1, 10))]]);
    fireEvent.press(screen.getByText('Retry'));

    expect(await screen.findByTestId('hero-card')).toBeOnTheScreen();
    expect(screen.queryByText('Mission aborted')).not.toBeOnTheScreen();
  });

  it('shows an empty state when there are no stories', async () => {
    fakeNetwork([NO_LAUNCH, [/articles\//, () => page([], false)]]);
    renderHome();

    expect(await screen.findByText('Nothing here yet')).toBeOnTheScreen();
    expect(screen.getByText('Pull down to refresh.')).toBeOnTheScreen();
    expect(screen.queryByTestId('hero-card')).not.toBeOnTheScreen();
  });

  describe('infinite scroll', () => {
    it('loads the next page when the end is reached, shows a spinner meanwhile and never repeats a story', async () => {
      const second = deferred<ReturnType<typeof page>>();
      const network = fakeNetwork([
        NO_LAUNCH,
        [
          /articles\//,
          url =>
            url.searchParams.get('offset') === '0'
              ? page(range(1, 10))
              : second.promise,
        ],
      ]);
      renderHome();
      await screen.findByTestId('hero-card');

      fireEvent(screen.UNSAFE_getByType(FlatList), 'endReached');

      expect(await screen.findByTestId('loading-more')).toBeOnTheScreen();
      expect(requested(network, /articles\//).map(u => u.searchParams.get('offset'))).toEqual([
        '0',
        '10',
      ]);

      // Page two repeats story 10, as can happen when a new story is published.
      second.resolve(page(range(10, 19)));
      await waitFor(() => expect(screen.queryByTestId('loading-more')).not.toBeOnTheScreen());

      const ids = listIds();
      expect(ids).toEqual(range(2, 19));
      expect(new Set(ids).size).toBe(ids.length);
    });

    it('does not ask for more when the last page has been reached', async () => {
      const network = fakeNetwork([NO_LAUNCH, [/articles\//, () => page(range(1, 10), false)]]);
      renderHome();
      await screen.findByTestId('hero-card');

      fireEvent(screen.UNSAFE_getByType(FlatList), 'endReached');
      fireEvent(screen.UNSAFE_getByType(FlatList), 'endReached');

      expect(requested(network, /articles\//)).toHaveLength(1);
      expect(screen.queryByTestId('loading-more')).not.toBeOnTheScreen();
    });

    it('pull to refresh goes back to the first page', async () => {
      const network = fakeNetwork([
        NO_LAUNCH,
        [
          /articles\//,
          url => (url.searchParams.get('offset') === '0' ? page(range(1, 10)) : page(range(11, 20))),
        ],
      ]);
      renderHome();
      await screen.findByTestId('hero-card');
      fireEvent(screen.UNSAFE_getByType(FlatList), 'endReached');
      await waitFor(() => expect(listIds()).toHaveLength(19));

      await act(async () => {
        screen.UNSAFE_getByType(FlatList).props.refreshControl.props.onRefresh();
      });

      await waitFor(() => expect(listIds()).toEqual(range(2, 10)));
      const offsets = requested(network, /articles\//).map(u => u.searchParams.get('offset'));
      expect(offsets[offsets.length - 1]).toBe('0');
    });
  });

  describe('filter chips', () => {
    it('switches to blogs and loads them from the start', async () => {
      const network = fakeNetwork([
        NO_LAUNCH,
        [/blogs\//, () => page(range(101, 110))],
        [/articles\//, () => page(range(1, 10))],
      ]);
      renderHome();
      await screen.findByTestId('hero-card');

      fireEvent.press(screen.getByText('Blogs'));

      await waitFor(() =>
        expect(within(screen.getByTestId('hero-card')).getByText('Story 101')).toBeOnTheScreen(),
      );
      expect(requested(network, /blogs\//)[0].searchParams.get('offset')).toBe('0');
    });

    it('does nothing when the chip that is already selected is pressed again', async () => {
      const network = fakeNetwork([NO_LAUNCH, [/articles\//, () => page(range(1, 10))]]);
      renderHome();
      await screen.findByTestId('hero-card');

      fireEvent.press(screen.getByText('Articles'));

      expect(requested(network, /articles\//)).toHaveLength(1);
    });
  });

  describe('opening and saving stories', () => {
    it('opens Details with only the type and id when a card or the hero is tapped', async () => {
      fakeNetwork([NO_LAUNCH, [/articles\//, () => page(range(1, 10))]]);
      renderHome();
      await screen.findByTestId('hero-card');

      fireEvent.press(screen.getByTestId('card-3'));
      expect(mockNavigate).toHaveBeenLastCalledWith('Details', {type: 'articles', id: 3});

      fireEvent.press(screen.getByTestId('hero-card'));
      expect(mockNavigate).toHaveBeenLastCalledWith('Details', {type: 'articles', id: 1});
    });

    it('saves a story with its heart, and removes it when the heart is pressed again', async () => {
      fakeNetwork([NO_LAUNCH, [/articles\//, () => page(range(1, 10))]]);
      const {store} = renderHome();
      await screen.findByTestId('hero-card');
      const card = within(screen.getByTestId('card-2'));

      fireEvent.press(card.getByLabelText('Add to favourites'));
      expect(store.getState().favourites.items['articles:2']).toMatchObject({
        id: 2,
        type: 'articles',
        title: 'Story 2',
        news_site: 'NASA',
      });
      expect(card.getByLabelText('Remove from favourites')).toBeOnTheScreen();
      expect(mockNavigate).not.toHaveBeenCalled();

      fireEvent.press(card.getByLabelText('Remove from favourites'));
      expect(store.getState().favourites.items['articles:2']).toBeUndefined();
    });

    it('shows stories that were saved earlier as already saved', async () => {
      fakeNetwork([NO_LAUNCH, [/articles\//, () => page(range(1, 10))]]);
      const saved = {...story(4), type: 'articles' as const, image_url: 'x'};
      renderHome(
        makeStore({
          auth: {user: {id: 1, username: 'emilys', firstName: 'Emily'}},
          favourites: {items: {'articles:4': saved}, hydrated: true},
        }),
      );
      await screen.findByTestId('hero-card');

      expect(
        within(screen.getByTestId('card-4')).getByLabelText('Remove from favourites'),
      ).toBeOnTheScreen();
      expect(
        within(screen.getByTestId('card-5')).getByLabelText('Add to favourites'),
      ).toBeOnTheScreen();
    });
  });
});
