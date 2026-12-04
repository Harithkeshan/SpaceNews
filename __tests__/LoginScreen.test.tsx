import React from 'react';
import {fireEvent, screen, waitFor} from '@testing-library/react-native';
import {LoginScreen} from '../src/features/auth/screens/LoginScreen';
import {fakeNetwork, deferred, requested} from '../test-utils/fakeNetwork';
import {renderWithProviders} from '../test-utils/renderWithProviders';
import {resetKeychain} from '../test-utils/memoryKeychain';

jest.mock('react-native-keychain', () =>
  require('../test-utils/memoryKeychain').keychainMock,
);

const demoUser = {
  accessToken: 'server-token',
  id: 1,
  username: 'emilys',
  firstName: 'Emily',
  email: 'emily@x.dummyjson.com',
};

const navigate = jest.fn();

function renderLogin(params?: {registered?: boolean}) {
  const route = {key: 'Login', name: 'Login', params};
  return renderWithProviders(
    <LoginScreen route={route as never} navigation={{navigate} as never} />,
  );
}

const fillAndSubmit = (username: string, password: string) => {
  fireEvent.changeText(screen.getByLabelText('Username'), username);
  fireEvent.changeText(screen.getByLabelText('Password'), password);
  fireEvent.press(screen.getByText('Log in'));
};

describe('LoginScreen', () => {
  beforeEach(() => {
    resetKeychain();
    navigate.mockClear();
  });

  it('shows the app name, both fields and the demo account hint', () => {
    renderLogin();
    expect(screen.getByText('Mission Control')).toBeOnTheScreen();
    expect(screen.getByLabelText('Username')).toBeOnTheScreen();
    expect(screen.getByLabelText('Password')).toBeOnTheScreen();
    expect(screen.getByText('Demo account: emilys / emilyspass')).toBeOnTheScreen();
  });

  it('explains what is wrong when the form is sent empty, without calling the server', async () => {
    const network = fakeNetwork([]);
    renderLogin();
    fireEvent.press(screen.getByText('Log in'));

    expect(await screen.findByText('Username must be at least 3 characters')).toBeOnTheScreen();
    expect(screen.getByText('Password must be at least 6 characters')).toBeOnTheScreen();
    expect(network).not.toHaveBeenCalled();
  });

  it('rejects a password that is too short', async () => {
    const network = fakeNetwork([]);
    renderLogin();
    fillAndSubmit('emilys', '123');

    expect(await screen.findByText('Password must be at least 6 characters')).toBeOnTheScreen();
    expect(screen.queryByText('Username must be at least 3 characters')).not.toBeOnTheScreen();
    expect(network).not.toHaveBeenCalled();
  });

  it('signs in with the demo account and keeps the user in the store', async () => {
    const network = fakeNetwork([[/auth\/login/, () => ({body: demoUser})]]);
    const {store} = renderLogin();
    fillAndSubmit('emilys', 'emilyspass');

    await waitFor(() => expect(store.getState().auth.status).toBe('signedIn'));
    expect(store.getState().auth.user).toMatchObject({
      username: 'emilys',
      firstName: 'Emily',
      source: 'demo',
    });
    expect(store.getState().auth.token).toBe('server-token');

    const [call] = network.mock.calls as unknown as [string, {body: string}][];
    expect(JSON.parse(call[1].body)).toMatchObject({username: 'emilys', password: 'emilyspass'});
  });

  it('shows the server message when the login is wrong', async () => {
    fakeNetwork([[/auth\/login/, () => ({status: 400, body: {message: 'Invalid credentials'}})]]);
    const {store} = renderLogin();
    fillAndSubmit('emilys', 'wrong-password');

    expect(await screen.findByText('Invalid credentials')).toBeOnTheScreen();
    expect(store.getState().auth.status).not.toBe('signedIn');
  });

  it('swaps the Log in button for a spinner while waiting, so it cannot be sent twice', async () => {
    const pending = deferred<{body: unknown}>();
    const network = fakeNetwork([[/auth\/login/, () => pending.promise]]);
    const {store} = renderLogin();

    fillAndSubmit('emilys', 'emilyspass');
    await waitFor(() => expect(store.getState().auth.loading).toBe(true));
    expect(screen.queryByText('Log in')).not.toBeOnTheScreen();

    pending.resolve({body: demoUser});
    await waitFor(() => expect(store.getState().auth.status).toBe('signedIn'));
    expect(requested(network, /auth\/login/)).toHaveLength(1);
  });

  it('goes to the sign-up screen from the link', () => {
    renderLogin();
    fireEvent.press(screen.getByText('Create an account'));
    expect(navigate).toHaveBeenCalledWith('Register');
  });

  it('tells a new user the account is ready, but only after sign-up', () => {
    const {unmount} = renderLogin({registered: true});
    expect(
      screen.getByText('Account created. Log in with your new username and password.'),
    ).toBeOnTheScreen();
    unmount();

    renderLogin();
    expect(screen.queryByText(/Account created/)).not.toBeOnTheScreen();
  });
});
