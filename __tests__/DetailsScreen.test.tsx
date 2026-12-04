import React from 'react';
import {Share} from 'react-native';
import {fireEvent, screen, waitFor, within} from '@testing-library/react-native';
import {DetailsScreen} from '../src/features/articles/screens/DetailsScreen';
import {deferred, fakeNetwork, requested} from '../test-utils/fakeNetwork';
import {makeStore, renderWithProviders} from '../test-utils/renderWithProviders';

const SENTENCE =
  'The mission team confirmed that the spacecraft finished its manoeuvre and every instrument is healthy. ';
const ARTICLE_PAGE = `<!DOCTYPE html><html><head><title>Probe news</title></head><body>
  <nav>Home News</nav>
  <article><h1>Probe completes flyby</h1>
    <p>${SENTENCE.repeat(5)}</p>
    <h2>What happens next</h2>
    <p>${SENTENCE.repeat(5)}</p><p>${SENTENCE.repeat(5)}</p>
  </article><footer>© 2026 Example</footer></body></html>`;

const STORY_URL = 'https://example.com/news/probe-flyby';

const apiStory = (overrides: Record<string, unknown> = {}) => ({
  id: 5,
  title: 'Probe completes Earth flyby',
  url: STORY_URL,
  image_url: 'https://example.com/photo.jpg',
  news_site: 'NASA',
  summary: 'A short summary from the news API.',
  published_at: '2026-12-01T10:00:00Z',
  updated_at: '2026-12-03T10:00:00Z',
  featured: true,
  authors: [{name: 'NASA'}],
  ...overrides,
});

const related = (id: number) => ({
  ...apiStory({id, title: `Related story ${id}`, featured: false}),
});

const goBack = jest.fn();
const push = jest.fn();
const navigate = jest.fn();

type Routes = {
  story?: () => {status?: number; body?: unknown};
  page?: () => {status?: number; html?: string} | Promise<{status?: number; html?: string}>;
  more?: () => {status?: number; body?: unknown};
};

// A fake internet with the three things this screen asks for.
function network({story, page, more}: Routes = {}) {
  return fakeNetwork([
    [/v4\/articles\/5\//, story ?? (() => ({body: apiStory()}))],
    [
      /v4\/articles\/\?/,
      more ?? (() => ({body: {count: 4, next: null, results: [apiStory(), related(6), related(7), related(8)]}})),
    ],
    [/example\.com/, page ?? (() => ({html: ARTICLE_PAGE}))],
  ]);
}

function renderDetails(store = makeStore()) {
  const route = {key: 'Details', name: 'Details', params: {type: 'articles', id: 5}};
  return renderWithProviders(
    <DetailsScreen
      route={route as never}
      navigation={{goBack, push, navigate} as never}
    />,
    {store},
  );
}

describe('DetailsScreen', () => {
  beforeEach(() => {
    goBack.mockClear();
    push.mockClear();
    navigate.mockClear();
  });

  describe('loading the story', () => {
    it('asks for the story by its id and shows its title, tags and details', async () => {
      const fetchMock = network();
      renderDetails();

      expect(await screen.findByText('Probe completes Earth flyby')).toBeOnTheScreen();
      expect(requested(fetchMock, /v4\/articles\/5\//)).toHaveLength(1);

      expect(screen.getByText('Article')).toBeOnTheScreen();
      expect(screen.getByText('Featured')).toBeOnTheScreen();
      expect(screen.getByText('STORY DETAILS')).toBeOnTheScreen();
      expect(screen.getByText('Source')).toBeOnTheScreen();
      expect(screen.getByText('Published')).toBeOnTheScreen();
      expect(screen.getByText('Updated')).toBeOnTheScreen();
    });

    it('leaves out the author when it only repeats the news site, and shows a real name', async () => {
      network();
      const {unmount} = renderDetails();
      await screen.findByText('Probe completes Earth flyby');
      expect(screen.queryByText('Author')).not.toBeOnTheScreen();
      unmount();

      network({story: () => ({body: apiStory({authors: [{name: 'Jane Doe'}]})})});
      renderDetails();
      expect(await screen.findByText('Jane Doe')).toBeOnTheScreen();
      expect(screen.getByText('Author')).toBeOnTheScreen();
    });

    it('hides the Featured tag and the Updated row when they do not apply', async () => {
      network({story: () => ({body: apiStory({featured: false, updated_at: '2026-12-01T10:05:00Z'})})});
      renderDetails();

      await screen.findByText('Probe completes Earth flyby');
      expect(screen.queryByText('Featured')).not.toBeOnTheScreen();
      expect(screen.queryByText('Updated')).not.toBeOnTheScreen();
    });

    it('shows an error with a Retry button, and the story after a successful retry', async () => {
      network({story: () => ({status: 500, body: {}})});
      renderDetails();
      expect(await screen.findByText('Mission aborted')).toBeOnTheScreen();

      network();
      fireEvent.press(screen.getByText('Retry'));
      expect(await screen.findByText('Probe completes Earth flyby')).toBeOnTheScreen();
    });
  });

  describe('the full story text', () => {
    it('shows the API summary while the text loads, then the article text instead of it', async () => {
      const page = deferred<{html: string}>();
      network({page: () => page.promise});
      renderDetails();

      expect(await screen.findByText('A short summary from the news API.')).toBeOnTheScreen();
      expect(screen.getByTestId('story-loading')).toBeOnTheScreen();

      page.resolve({html: ARTICLE_PAGE});
      // The loading placeholder also says "FULL STORY", so wait for real text.
      expect(await screen.findByText('What happens next')).toBeOnTheScreen();
      expect(screen.queryByTestId('story-loading')).not.toBeOnTheScreen();
      expect(screen.getByText('FULL STORY')).toBeOnTheScreen();
      expect(screen.queryByText('A short summary from the news API.')).not.toBeOnTheScreen();
      expect(screen.getByText(/Text from example\.com/)).toBeOnTheScreen();
    });

    it('keeps the summary and explains when the site does not let the app show its story', async () => {
      network({page: () => ({status: 403, html: 'Forbidden'})});
      renderDetails();

      expect(
        await screen.findByText('example.com does not let other apps show its stories.'),
      ).toBeOnTheScreen();
      expect(screen.getByText('A short summary from the news API.')).toBeOnTheScreen();
    });

    it('opens the original page in the in-app reader, from the text or from the explanation', async () => {
      network();
      const {unmount} = renderDetails();
      fireEvent.press(await screen.findByText('Open original page'));
      expect(navigate).toHaveBeenLastCalledWith('Reader', {url: STORY_URL, title: 'NASA'});
      unmount();

      network({page: () => ({status: 403, html: 'Forbidden'})});
      renderDetails();
      fireEvent.press(await screen.findByText('Open original page'));
      expect(navigate).toHaveBeenCalledTimes(2);
    });
  });

  describe('favourite, share and back', () => {
    it('saves the story from the heart in the top bar and removes it again', async () => {
      network();
      const {store} = renderDetails();
      await screen.findByText('Probe completes Earth flyby');

      fireEvent.press(screen.getByLabelText('Add to favourites'));
      expect(store.getState().favourites.items['articles:5']).toMatchObject({
        id: 5,
        type: 'articles',
        title: 'Probe completes Earth flyby',
        news_site: 'NASA',
      });
      expect(screen.getByLabelText('Remove from favourites')).toBeOnTheScreen();

      fireEvent.press(screen.getByLabelText('Remove from favourites'));
      expect(store.getState().favourites.items['articles:5']).toBeUndefined();
    });

    it('shows a story that was saved earlier as saved', async () => {
      network();
      const saved = {
        id: 5,
        type: 'articles' as const,
        title: 'Probe completes Earth flyby',
        image_url: 'x',
        news_site: 'NASA',
        published_at: '2026-12-01T10:00:00Z',
        summary: '',
      };
      renderDetails(makeStore({favourites: {items: {'articles:5': saved}, hydrated: true}}));
      await screen.findByText('Probe completes Earth flyby');
      expect(screen.getByLabelText('Remove from favourites')).toBeOnTheScreen();
    });

    it('shares the title and the link', async () => {
      network();
      const share = jest
        .spyOn(Share, 'share')
        .mockResolvedValue({action: 'sharedAction', activityType: undefined});
      renderDetails();
      await screen.findByText('Probe completes Earth flyby');

      fireEvent.press(screen.getByLabelText('Share this story'));

      await waitFor(() =>
        expect(share).toHaveBeenCalledWith({
          message: `Probe completes Earth flyby\n${STORY_URL}`,
        }),
      );
      share.mockRestore();
    });

    it('goes back with the arrow', async () => {
      network();
      renderDetails();
      await screen.findByText('Probe completes Earth flyby');
      fireEvent.press(screen.getByLabelText('Go back'));
      expect(goBack).toHaveBeenCalledTimes(1);
    });

    it('has no share button while the story is still loading', () => {
      network({story: () => new Promise(() => undefined) as never});
      renderDetails();
      expect(screen.queryByLabelText('Share this story')).not.toBeOnTheScreen();
      expect(screen.getByLabelText('Go back')).toBeOnTheScreen();
    });
  });

  describe('more from the same source', () => {
    it('shows the other stories from the news site, without the one being read', async () => {
      const fetchMock = network();
      renderDetails();

      expect(await screen.findByText('MORE FROM NASA')).toBeOnTheScreen();
      expect(screen.getByLabelText('Open Related story 6')).toBeOnTheScreen();
      expect(screen.getByLabelText('Open Related story 7')).toBeOnTheScreen();
      expect(screen.getByLabelText('Open Related story 8')).toBeOnTheScreen();
      expect(screen.queryByLabelText('Open Probe completes Earth flyby')).not.toBeOnTheScreen();
      expect(requested(fetchMock, /news_site=NASA/)).toHaveLength(1);
    });

    it('opens a related story on top of this one, so Back returns here', async () => {
      network();
      renderDetails();
      fireEvent.press(await screen.findByLabelText('Open Related story 7'));
      expect(push).toHaveBeenCalledWith('Details', {type: 'articles', id: 7});
    });

    it('says so, with a Retry button, when the related stories cannot be loaded', async () => {
      network({more: () => ({status: 500, body: {}})});
      renderDetails();

      expect(await screen.findByText("Couldn't load more stories.")).toBeOnTheScreen();
      // The rest of the page still works.
      expect(screen.getByText('Probe completes Earth flyby')).toBeOnTheScreen();
      expect(within(screen.getByLabelText('Try loading more stories again'))).toBeTruthy();
    });

    it('hides the section when the source has no other stories', async () => {
      network({more: () => ({body: {count: 1, next: null, results: [apiStory()]}})});
      renderDetails();

      await screen.findByText('Probe completes Earth flyby');
      await waitFor(() => expect(screen.queryByTestId('more-loading')).not.toBeOnTheScreen());
      expect(screen.queryByText('MORE FROM NASA')).not.toBeOnTheScreen();
    });
  });
});
