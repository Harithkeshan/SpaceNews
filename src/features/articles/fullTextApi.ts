import {createApi, fakeBaseQuery} from '@reduxjs/toolkit/query/react';
import {extractStory, FullStory} from './fullText';
import {isWebUrl} from './reader';

// Why the full story could not be shown. The screen explains each one and
// always offers to open the original page instead.
export type FullTextFailure =
  | 'blocked' // the site refuses to send its page to this app
  | 'not-article' // there is no readable article text on the page
  | 'failed'; // offline, timed out or a server error

export class FullTextError extends Error {
  constructor(public kind: FullTextFailure) {
    super(kind);
  }
}

// A normal mobile browser identity, as a browser's own reader mode would send.
const MOBILE_UA =
  'Mozilla/5.0 (Linux; Android 13; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36';
const DEFAULT_TIMEOUT_MS = 15000;
// Pages bigger than this are not articles worth parsing on a phone.
const MAX_HTML_CHARS = 3000000;

type Options = {timeoutMs?: number};

// Downloads a story's page and returns its readable text. The page is only
// read, never stored. Sites that block the request are not worked around: the
// caller falls back to showing the original page in the in-app browser.
export async function loadFullStory(
  url: string,
  {timeoutMs = DEFAULT_TIMEOUT_MS}: Options = {},
): Promise<FullStory> {
  if (!isWebUrl(url)) {
    throw new FullTextError('not-article');
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let html: string;
  try {
    const response = await fetch(url, {
      headers: {'User-Agent': MOBILE_UA, Accept: 'text/html,application/xhtml+xml'},
      signal: controller.signal,
    });
    if (!response.ok) {
      const refused = [401, 403, 429, 451, 503].includes(response.status);
      throw new FullTextError(refused ? 'blocked' : 'failed');
    }
    if (!(response.headers.get('content-type') ?? '').includes('html')) {
      throw new FullTextError('not-article');
    }
    html = await response.text();
  } catch (error) {
    throw error instanceof FullTextError ? error : new FullTextError('failed');
  } finally {
    clearTimeout(timer);
  }

  if (html.length > MAX_HTML_CHARS) {
    throw new FullTextError('not-article');
  }
  // Let the screen draw before the page is parsed, which keeps the UI smooth.
  await new Promise<void>(resolve => setTimeout(resolve, 0));

  const story = extractStory(html);
  if (!story) {
    throw new FullTextError('not-article');
  }
  return story;
}

export const fullTextApi = createApi({
  reducerPath: 'fullTextApi',
  baseQuery: fakeBaseQuery<{kind: FullTextFailure}>(),
  // Kept in memory for five minutes so reopening a story is instant. Nothing
  // is written to the phone's storage.
  keepUnusedDataFor: 300,
  endpoints: builder => ({
    getFullStory: builder.query<FullStory, string>({
      queryFn: async url => {
        try {
          return {data: await loadFullStory(url)};
        } catch (error) {
          const kind = error instanceof FullTextError ? error.kind : 'failed';
          return {error: {kind}};
        }
      },
    }),
  }),
});

export const {useGetFullStoryQuery} = fullTextApi;
