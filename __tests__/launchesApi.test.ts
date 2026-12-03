import {configureStore} from '@reduxjs/toolkit';
import {launchesApi} from '../src/features/launches/launchesApi';

const launch = {
  id: 'abc',
  name: 'Falcon 9 Block 5 | CHORUS',
  net: '2026-12-04T12:55:00Z',
  status: {name: 'Go for Launch', abbrev: 'Go'},
  lsp_name: 'SpaceX',
  mission_type: 'Earth Science',
  location: 'Cape Canaveral SFS, FL, USA',
  pad: 'Space Launch Complex 40',
  image: null,
};

const makeStore = () =>
  configureStore({
    reducer: {[launchesApi.reducerPath]: launchesApi.reducer},
    middleware: g => g().concat(launchesApi.middleware),
  });

function mockResponse(body: unknown, status = 200) {
  const fetchMock = jest.fn(() =>
    Promise.resolve(
      new Response(JSON.stringify(body), {
        status,
        headers: {'Content-Type': 'application/json'},
      }),
    ),
  );
  globalThis.fetch = fetchMock as unknown as typeof fetch;
  return fetchMock;
}

describe('launchesApi.getNextLaunch', () => {
  it('returns the first upcoming launch and asks for just one', async () => {
    const fetchMock = mockResponse({count: 5, results: [launch, {...launch, id: 'x'}]});
    const store = makeStore();

    const result = await store.dispatch(launchesApi.endpoints.getNextLaunch.initiate());

    expect(result.data?.id).toBe('abc');
    expect(result.data?.name).toBe('Falcon 9 Block 5 | CHORUS');
    const request = fetchMock.mock.calls[0] as unknown as [Request];
    expect(request[0].url).toContain('limit=1');
    store.dispatch(launchesApi.util.resetApiState()); // stop cache timers
  });

  it('returns null when there are no upcoming launches', async () => {
    mockResponse({count: 0, results: []});
    const store = makeStore();

    const result = await store.dispatch(launchesApi.endpoints.getNextLaunch.initiate());

    expect(result.data).toBeNull();
    store.dispatch(launchesApi.util.resetApiState());
  });

  it('reports an error when the API says it is busy (429)', async () => {
    mockResponse({detail: 'Request was throttled.'}, 429);
    const store = makeStore();

    const result = await store.dispatch(launchesApi.endpoints.getNextLaunch.initiate());

    expect(result.isError).toBe(true);
    store.dispatch(launchesApi.util.resetApiState());
  });
});
