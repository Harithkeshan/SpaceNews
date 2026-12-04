import {configureStore} from '@reduxjs/toolkit';
import {articlesApi} from '../src/features/articles/articlesApi';
import type {Article} from '../src/features/articles/types';

const art = (id: number): Article => ({
  id,
  title: `t${id}`,
  url: '',
  image_url: '',
  news_site: 'NASA Spaceflight',
  summary: '',
  published_at: '2026-01-01T00:00:00Z',
});

const makeStore = () =>
  configureStore({
    reducer: {[articlesApi.reducerPath]: articlesApi.reducer},
    middleware: g => g().concat(articlesApi.middleware),
  });

function mockResults(ids: number[]) {
  const fetchMock = jest.fn(() =>
    Promise.resolve(
      new Response(JSON.stringify({count: 99, next: null, results: ids.map(art)}), {
        status: 200,
        headers: {'Content-Type': 'application/json'},
      }),
    ),
  );
  globalThis.fetch = fetchMock as unknown as typeof fetch;
  return fetchMock;
}

describe('articlesApi.getMoreFromSource', () => {
  it('asks only for the same news site and one extra story', async () => {
    const fetchMock = mockResults([1, 2, 3, 4, 5]);
    const store = makeStore();

    await store.dispatch(
      articlesApi.endpoints.getMoreFromSource.initiate({
        type: 'articles',
        site: 'NASA Spaceflight',
        excludeId: 3,
      }),
    );

    const [request] = fetchMock.mock.calls[0] as unknown as [Request];
    expect(request.url).toContain('articles/?limit=5');
    expect(request.url).toContain('news_site=NASA%20Spaceflight');
    store.dispatch(articlesApi.util.resetApiState()); // stop cache timers
  });

  it('leaves out the story being read and keeps at most four', async () => {
    mockResults([1, 2, 3, 4, 5]);
    const store = makeStore();

    const result = await store.dispatch(
      articlesApi.endpoints.getMoreFromSource.initiate({
        type: 'articles',
        site: 'NASA Spaceflight',
        excludeId: 2,
      }),
    );

    expect(result.data?.map(a => a.id)).toEqual([1, 3, 4, 5]);
    store.dispatch(articlesApi.util.resetApiState());
  });
});
