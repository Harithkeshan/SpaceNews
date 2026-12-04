// A fake internet for tests: answers each request by matching its address.

type Reply = {status?: number; body?: unknown; html?: string};
type Handler = (url: URL) => Reply | Promise<Reply>;
type Route = [RegExp, Handler];

const urlOf = (input: unknown): string => {
  if (typeof input === 'string') {
    return input;
  }
  return (input as {url: string}).url;
};

// Replaces fetch with a mock. The first route whose pattern matches the
// address answers. Anything else gets an empty 404, so a test never reaches
// the real network by accident.
export function fakeNetwork(routes: Route[]) {
  const fetchMock = jest.fn(async (input: unknown) => {
    const address = urlOf(input);
    const route = routes.find(([pattern]) => pattern.test(address));
    if (!route) {
      return new Response('{}', {status: 404});
    }
    const {status = 200, body = {}, html} = await route[1](new URL(address));
    if (html !== undefined) {
      return new Response(html, {status, headers: {'Content-Type': 'text/html'}});
    }
    return new Response(JSON.stringify(body), {
      status,
      headers: {'Content-Type': 'application/json'},
    });
  });
  globalThis.fetch = fetchMock as unknown as typeof fetch;
  return fetchMock;
}

// Addresses (from fetch's mock calls) that matched a pattern, newest last.
export function requested(fetchMock: jest.Mock, pattern: RegExp): URL[] {
  return fetchMock.mock.calls
    .map(([input]) => urlOf(input))
    .filter(address => pattern.test(address))
    .map(address => new URL(address));
}

// A promise a test can finish by hand, to hold a request "in flight".
export function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>(res => {
    resolve = res;
  });
  return {promise, resolve};
}
