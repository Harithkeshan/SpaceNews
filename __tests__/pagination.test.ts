import {configureStore} from '@reduxjs/toolkit';
import {articlesApi} from '../src/features/articles/articlesApi';
import type {Article} from '../src/features/articles/types';

const art = (id: number): Article => ({
  id,
  title: `t${id}`,
  url: '',
  image_url: '',
  news_site: 'S',
  summary: '',
  published_at: '2026-01-01T00:00:00Z',
});

const makeStore = () =>
  configureStore({
    reducer: {[articlesApi.reducerPath]: articlesApi.reducer},
    middleware: g => g().concat(articlesApi.middleware),
  });

function mockPages(pages: Record<number, {ids: number[]; next: boolean}>) {
  globalThis.fetch = jest.fn((input: any) => {
    const url = typeof input === 'string' ? input : input.url;
    const offset = Number(new URL(url).searchParams.get('offset'));
    const page = pages[offset];
    return Promise.resolve(
      new Response(
        JSON.stringify({
          count: 99,
          next: page.next ? 'next' : null,
          results: page.ids.map(art),
        }),
        {status: 200, headers: {'Content-Type': 'application/json'}},
      ),
    );
  }) as any;
}

describe('infinite scroll cache', () => {
  it('appends pages without duplicates and resets on refresh', async () => {
    mockPages({
      0: {ids: [1, 2, 3], next: true},
      3: {ids: [3, 4, 5], next: true}, // id 3 overlaps (new article shifted the list)
    });
    const store = makeStore();
    const read = () =>
      articlesApi.endpoints.getList.select({type: 'articles', offset: 0})(store.getState() as any).data;

    await store.dispatch(articlesApi.endpoints.getList.initiate({type: 'articles', offset: 0}));
    expect(read()?.results.map(a => a.id)).toEqual([1, 2, 3]);

    await store.dispatch(articlesApi.endpoints.getList.initiate({type: 'articles', offset: 3}));
    expect(read()?.results.map(a => a.id)).toEqual([1, 2, 3, 4, 5]);

    // Pull to refresh = asking for offset 0 again: list is replaced by page 1.
    await store.dispatch(articlesApi.endpoints.getList.initiate({type: 'articles', offset: 0}));
    expect(read()?.results.map(a => a.id)).toEqual([1, 2, 3]);
    store.dispatch(articlesApi.util.resetApiState()); // stop cache timers
  });
});
