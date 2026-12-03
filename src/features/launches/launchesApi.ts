import {createApi, fetchBaseQuery} from '@reduxjs/toolkit/query/react';
import type {Launch, LaunchListResponse} from './types';

export const launchesApi = createApi({
  reducerPath: 'launchesApi',
  baseQuery: fetchBaseQuery({baseUrl: 'https://ll.thespacedevs.com/2.2.0/'}),
  // The free API allows about 15 requests an hour, so keep the answer for
  // ten minutes instead of asking again every time Home is shown.
  keepUnusedDataFor: 600,
  endpoints: builder => ({
    getNextLaunch: builder.query<Launch | null, void>({
      query: () =>
        'launch/upcoming/?limit=1&mode=list&hide_recent_previous=true',
      transformResponse: (response: LaunchListResponse) =>
        response.results?.[0] ?? null,
    }),
  }),
});

export const {useGetNextLaunchQuery} = launchesApi;
