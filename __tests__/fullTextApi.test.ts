import {configureStore} from '@reduxjs/toolkit';
import {
  FullTextError,
  fullTextApi,
  loadFullStory,
} from '../src/features/articles/fullTextApi';

const SENTENCE =
  'The mission team confirmed that the spacecraft finished its manoeuvre and every instrument is healthy. ';
const ARTICLE_HTML = `<!DOCTYPE html><html><head><title>Probe news</title></head><body>
  <nav>Home News</nav>
  <article><h1>Probe completes flyby</h1>
    <p>${SENTENCE.repeat(5)}</p><p>${SENTENCE.repeat(5)}</p><p>${SENTENCE.repeat(5)}</p>
  </article><footer>© 2026 Example</footer></body></html>`;
const URL = 'https://example.com/news/probe-flyby';

function mockFetch(body: string, init: {status?: number; type?: string} = {}) {
  const fetchMock = jest.fn(() =>
    Promise.resolve(
      new Response(body, {
        status: init.status ?? 200,
        headers: {'Content-Type': init.type ?? 'text/html; charset=utf-8'},
      }),
    ),
  );
  globalThis.fetch = fetchMock as unknown as typeof fetch;
  return fetchMock;
}

const kindOf = async (promise: Promise<unknown>) => {
  try {
    await promise;
    return 'no error';
  } catch (error) {
    return error instanceof FullTextError ? error.kind : 'unexpected error';
  }
};

describe('loadFullStory', () => {
  afterEach(() => jest.restoreAllMocks());

  it('returns the readable story from a normal page', async () => {
    const fetchMock = mockFetch(ARTICLE_HTML);
    const story = await loadFullStory(URL);

    expect(story.words).toBeGreaterThan(120);
    expect(story.blocks.map(b => b.text).join(' ')).toContain('The mission team confirmed');
    expect(story.blocks.map(b => b.text).join(' ')).not.toContain('All rights');
    const [calledUrl, options] = fetchMock.mock.calls[0] as unknown as [
      string,
      {headers: Record<string, string>},
    ];
    expect(calledUrl).toBe(URL);
    expect(options.headers.Accept).toContain('text/html');
    expect(options.headers['User-Agent']).toContain('Mobile');
  });

  it('says "blocked" when the site refuses the request, and does not try to get around it', async () => {
    const fetchMock = mockFetch('Forbidden', {status: 403});
    expect(await kindOf(loadFullStory(URL))).toBe('blocked');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('treats too many requests and unavailable as blocked too', async () => {
    mockFetch('', {status: 429});
    expect(await kindOf(loadFullStory(URL))).toBe('blocked');
    mockFetch('', {status: 503});
    expect(await kindOf(loadFullStory(URL))).toBe('blocked');
  });

  it('says "failed" for other server errors', async () => {
    mockFetch('Not found', {status: 404});
    expect(await kindOf(loadFullStory(URL))).toBe('failed');
    mockFetch('Oops', {status: 500});
    expect(await kindOf(loadFullStory(URL))).toBe('failed');
  });

  it('says "failed" when the phone is offline', async () => {
    globalThis.fetch = jest.fn(() =>
      Promise.reject(new TypeError('Network request failed')),
    ) as unknown as typeof fetch;
    expect(await kindOf(loadFullStory(URL))).toBe('failed');
  });

  it('gives up with "failed" when the site is too slow', async () => {
    globalThis.fetch = jest.fn(
      (_url: string, init: {signal: AbortSignal}) =>
        new Promise((_resolve, reject) => {
          init.signal.addEventListener('abort', () => reject(new Error('aborted')));
        }),
    ) as unknown as typeof fetch;
    expect(await kindOf(loadFullStory(URL, {timeoutMs: 20}))).toBe('failed');
  });

  it('says "not-article" when the page has no readable story', async () => {
    mockFetch('<html><body><p>Too short to be a story.</p></body></html>');
    expect(await kindOf(loadFullStory(URL))).toBe('not-article');
  });

  it('says "not-article" for a bot-check page', async () => {
    mockFetch(
      '<html><head><title>One moment, please...</title></head><body><p>Please wait while your request is being verified...</p></body></html>',
    );
    expect(await kindOf(loadFullStory(URL))).toBe('not-article');
  });

  it('says "not-article" when the address is not HTML', async () => {
    mockFetch('{"a":1}', {type: 'application/json'});
    expect(await kindOf(loadFullStory(URL))).toBe('not-article');
  });

  it('never requests an address that is not a normal web link', async () => {
    const fetchMock = mockFetch(ARTICLE_HTML);
    expect(await kindOf(loadFullStory('intent://open#Intent;end'))).toBe('not-article');
    expect(await kindOf(loadFullStory('file:///sdcard/a.html'))).toBe('not-article');
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('fullTextApi.getFullStory', () => {
  const makeStore = () =>
    configureStore({
      reducer: {[fullTextApi.reducerPath]: fullTextApi.reducer},
      middleware: g => g().concat(fullTextApi.middleware),
    });

  it('gives the story as data', async () => {
    mockFetch(ARTICLE_HTML);
    const store = makeStore();
    const result = await store.dispatch(fullTextApi.endpoints.getFullStory.initiate(URL));
    expect(result.data?.words).toBeGreaterThan(120);
    store.dispatch(fullTextApi.util.resetApiState()); // stop cache timers
  });

  it('gives the reason as an error when it fails', async () => {
    mockFetch('Forbidden', {status: 403});
    const store = makeStore();
    const result = await store.dispatch(fullTextApi.endpoints.getFullStory.initiate(URL));
    expect(result.isError).toBe(true);
    expect(result.error).toEqual({kind: 'blocked'});
    store.dispatch(fullTextApi.util.resetApiState());
  });
});
