import {configureStore} from '@reduxjs/toolkit';
import authReducer, {login, register} from '../src/features/auth/authSlice';

// In-memory stand-in for the Keychain so saved accounts can be read back.
const mockStore: Record<string, string> = {};
jest.mock('react-native-keychain', () => ({
  setGenericPassword: jest.fn((_user: string, password: string, opts: {service: string}) => {
    mockStore[opts.service] = password;
    return Promise.resolve(true);
  }),
  getGenericPassword: jest.fn((opts: {service: string}) =>
    Promise.resolve(
      mockStore[opts.service] ? {username: 'x', password: mockStore[opts.service]} : false,
    ),
  ),
  resetGenericPassword: jest.fn(() => Promise.resolve(true)),
}));

const demoLogin = {
  accessToken: 'server-token',
  id: 1,
  username: 'emilys',
  firstName: 'Emily',
  email: 'emily@x.dummyjson.com',
};

const makeStore = () => configureStore({reducer: {auth: authReducer}});

const newUser = {
  firstName: 'Ada',
  username: 'ada',
  email: 'ada@example.com',
  password: 'secret123',
  confirmPassword: 'secret123',
};

describe('login flow', () => {
  const fetchMock = jest.fn();

  beforeEach(() => {
    Object.keys(mockStore).forEach(k => delete mockStore[k]);
    fetchMock.mockReset();
    fetchMock.mockImplementation((url: string) =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve(url.endsWith('/auth/login') ? demoLogin : {}),
      }),
    );
    globalThis.fetch = fetchMock as unknown as typeof fetch;
  });

  it('logs a new account in without asking DummyJSON to log in', async () => {
    const store = makeStore();
    await store.dispatch(register(newUser));
    await store.dispatch(login({username: 'ada', password: 'secret123'}));

    const {auth} = store.getState();
    expect(auth.status).toBe('signedIn');
    expect(auth.user?.source).toBe('local');
    expect(auth.user?.firstName).toBe('Ada');
    const urls = fetchMock.mock.calls.map(c => c[0] as string);
    expect(urls.some(u => u.endsWith('/auth/login'))).toBe(false);
  });

  it('does not fall back to DummyJSON when a local password is wrong', async () => {
    const store = makeStore();
    await store.dispatch(register(newUser));
    fetchMock.mockClear();
    await store.dispatch(login({username: 'ada', password: 'not-the-password'}));

    expect(store.getState().auth.status).not.toBe('signedIn');
    expect(store.getState().auth.error).toBe('Invalid credentials');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('still logs demo users in through DummyJSON', async () => {
    const store = makeStore();
    await store.dispatch(login({username: 'emilys', password: 'emilyspass'}));

    const {auth} = store.getState();
    expect(auth.status).toBe('signedIn');
    expect(auth.user?.source).toBe('demo');
    expect(auth.token).toBe('server-token');
  });

  it('shows an error when the username is already taken', async () => {
    const store = makeStore();
    await store.dispatch(register(newUser));
    await store.dispatch(register(newUser));
    expect(store.getState().auth.error).toBe('That username is already taken');
  });
});
