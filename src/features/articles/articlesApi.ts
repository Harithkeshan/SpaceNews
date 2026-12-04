import {createApi, fetchBaseQuery} from '@reduxjs/toolkit/query/react';
import type {Article, ArticlePage, ContentType} from './types';
import {PAGE_SIZE, RELATED_LIMIT, mergeUnique, pickRelated} from './utils';

type ListArgs = {type: ContentType; offset: number};
type DetailArgs = {type: ContentType; id: number};
type SourceArgs = {type: ContentType; site: string; excludeId: number};

export const articlesApi = createApi({
  reducerPath: 'articlesApi',
  baseQuery: fetchBaseQuery({baseUrl: 'https://api.spaceflightnewsapi.net/v4/'}),
  endpoints: builder => ({
    // One cache entry per content type; pages are merged into it as the user scrolls.
    getList: builder.query<ArticlePage, ListArgs>({
      query: ({type, offset}) =>
        `${type}/?limit=${PAGE_SIZE}&offset=${offset}&ordering=-published_at`,
      serializeQueryArgs: ({endpointName, queryArgs}) =>
        `${endpointName}-${queryArgs.type}`,
      merge: (cache, incoming, {arg}) => {
        if (arg.offset === 0) {
          // First page or pull-to-refresh: replace everything.
          return incoming;
        }
        cache.results = mergeUnique(cache.results, incoming.results);
        cache.next = incoming.next;
        cache.count = incoming.count;
        return undefined;
      },
      forceRefetch: ({currentArg, previousArg}) =>
        currentArg?.offset !== previousArg?.offset,
    }),
    getDetail: builder.query<Article, DetailArgs>({
      query: ({type, id}) => `${type}/${id}/`,
    }),
    // Newest stories from the same news site, for "More from ..." on Details.
    // One extra is asked for because the story being read is dropped.
    getMoreFromSource: builder.query<Article[], SourceArgs>({
      query: ({type, site}) =>
        `${type}/?limit=${RELATED_LIMIT + 1}&news_site=${encodeURIComponent(site)}&ordering=-published_at`,
      transformResponse: (response: ArticlePage, _meta, {excludeId}) =>
        pickRelated(response.results, excludeId, RELATED_LIMIT),
    }),
  }),
});

export const {useGetListQuery, useGetDetailQuery, useGetMoreFromSourceQuery} =
  articlesApi;
