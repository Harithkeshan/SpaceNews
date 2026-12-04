import React from 'react';
import ReactTestRenderer, {act} from 'react-test-renderer';
import {Provider} from 'react-redux';
import {configureStore} from '@reduxjs/toolkit';
import {FullStory, unavailableMessage} from '../src/features/articles/components/FullStory';
import {fullTextApi} from '../src/features/articles/fullTextApi';

const SENTENCE =
  'The mission team confirmed that the spacecraft finished its manoeuvre and every instrument is healthy. ';
const OPENING = `${SENTENCE.repeat(2)}Opening paragraph of the story.`;
const HTML = `<!DOCTYPE html><html><head><title>Probe news</title></head><body>
  <article><h1>Probe completes flyby</h1>
    <p>${OPENING}</p>
    <h2>What happens next</h2>
    <p>${SENTENCE.repeat(5)}</p><p>${SENTENCE.repeat(5)}</p>
  </article></body></html>`;
const URL = 'https://www.example.com/news/probe-flyby';

function mockFetch(body: string, status = 200) {
  const fetchMock = jest.fn(() =>
    Promise.resolve(
      new Response(body, {status, headers: {'Content-Type': 'text/html'}}),
    ),
  );
  globalThis.fetch = fetchMock as unknown as typeof fetch;
  return fetchMock;
}

// Waits for the fake network call and the parsing to finish.
const settle = () =>
  act(async () => {
    await new Promise<void>(resolve => setTimeout(resolve, 60));
  });

// Every screen and store a test creates, so they can be closed afterwards.
// A screen left mounted would fetch again when the data is reset.
const active: {
  tree: ReactTestRenderer.ReactTestRenderer;
  store: {dispatch: (action: unknown) => unknown};
}[] = [];

async function render(summary = 'A different summary about something else.') {
  const store = configureStore({
    reducer: {[fullTextApi.reducerPath]: fullTextApi.reducer},
    middleware: g => g().concat(fullTextApi.middleware),
  });
  const onOpenOriginal = jest.fn();
  let tree!: ReactTestRenderer.ReactTestRenderer;
  await act(() => {
    tree = ReactTestRenderer.create(
      <Provider store={store}>
        <FullStory url={URL} summary={summary} onOpenOriginal={onOpenOriginal} />
      </Provider>,
    );
  });
  active.push({tree, store});
  return {tree, store, onOpenOriginal};
}

const text = (tree: ReactTestRenderer.ReactTestRenderer) => JSON.stringify(tree.toJSON());
const button = (tree: ReactTestRenderer.ReactTestRenderer, title: string) =>
  tree.root.findAllByProps({title}, {deep: false});

describe('FullStory', () => {
  afterEach(async () => {
    await act(async () => {
      active.forEach(({tree}) => tree.unmount());
    });
    active.forEach(({store}) => store.dispatch(fullTextApi.util.resetApiState()));
    active.length = 0;
    jest.restoreAllMocks();
  });

  it('shows a loading placeholder first, then the story text', async () => {
    mockFetch(HTML);
    const {tree} = await render();
    expect(tree.root.findAllByProps({testID: 'story-loading'}).length).toBeGreaterThan(0);

    await settle();
    expect(tree.root.findAllByProps({testID: 'story-loading'})).toHaveLength(0);
    expect(text(tree)).toContain('FULL STORY');
    expect(text(tree)).toContain('What happens next');
    expect(text(tree)).toContain('min read');
    expect(text(tree)).toContain('Text from www.example.com');
  });

  it('does not repeat the opening paragraph when it is the same as the summary', async () => {
    mockFetch(HTML);
    const {tree} = await render(OPENING);
    await settle();
    expect(text(tree)).not.toContain('Opening paragraph of the story.');
    expect(text(tree)).toContain('What happens next');
  });

  it('opens the original page from the button at the end of the story', async () => {
    mockFetch(HTML);
    const {tree, onOpenOriginal} = await render();
    await settle();
    await act(() => button(tree, 'Open original page')[0].props.onPress());
    expect(onOpenOriginal).toHaveBeenCalledTimes(1);
  });

  it('explains a blocked site and offers the original page, but no retry', async () => {
    mockFetch('Forbidden', 403);
    const {tree, onOpenOriginal} = await render();
    await settle();

    expect(text(tree)).toContain('www.example.com does not let other apps show its stories.');
    expect(button(tree, 'Try again')).toHaveLength(0);
    await act(() => button(tree, 'Open original page')[0].props.onPress());
    expect(onOpenOriginal).toHaveBeenCalledTimes(1);
  });

  it('offers to try again when the connection fails, and asks the site again', async () => {
    const fetchMock = mockFetch('Server error', 500);
    const {tree} = await render();
    await settle();
    expect(text(tree)).toContain("Couldn't load the full story");
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await act(() => button(tree, 'Try again')[0].props.onPress());
    await settle();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('says so when the page has no article text', async () => {
    mockFetch('<html><body><p>Just a video.</p></body></html>');
    const {tree} = await render();
    await settle();
    expect(text(tree)).toContain('no readable article text');
  });
});

describe('unavailableMessage', () => {
  it('has a different message for each reason', () => {
    const messages = (['blocked', 'not-article', 'failed'] as const).map(k =>
      unavailableMessage(k, 'nasa.gov'),
    );
    expect(new Set(messages).size).toBe(3);
    expect(messages[0]).toContain('nasa.gov');
  });
});
