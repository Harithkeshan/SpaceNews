import React from 'react';
import {fireEvent, screen, waitFor} from '@testing-library/react-native';
import {RegisterScreen} from '../src/features/auth/screens/RegisterScreen';
import {LoginScreen} from '../src/features/auth/screens/LoginScreen';
import {fakeNetwork, requested} from '../test-utils/fakeNetwork';
import {makeStore, renderWithProviders} from '../test-utils/renderWithProviders';
import {resetKeychain} from '../test-utils/memoryKeychain';

jest.mock('react-native-keychain', () =>
  require('../test-utils/memoryKeychain').keychainMock,
);

const navigate = jest.fn();

const renderRegister = (store = makeStore()) =>
  renderWithProviders(
    <RegisterScreen
      route={{key: 'Register', name: 'Register'} as never}
      navigation={{navigate} as never}
    />,
    {store},
  );

type Fields = Partial<Record<'First name' | 'Username' | 'Email' | 'Password' | 'Confirm password', string>>;

const GOOD: Required<Fields> = {
  'First name': 'Ada',
  Username: 'ada',
  Email: 'ada@example.com',
  Password: 'secret123',
  'Confirm password': 'secret123',
};

const fill = (overrides: Fields = {}) => {
  Object.entries({...GOOD, ...overrides}).forEach(([label, value]) =>
    fireEvent.changeText(screen.getByLabelText(label), value),
  );
};

const submit = () => fireEvent.press(screen.getByText('Sign up'));

describe('RegisterScreen', () => {
  beforeEach(() => {
    resetKeychain();
    navigate.mockClear();
    fakeNetwork([[/users\/add/, () => ({body: {id: 209}})]]);
  });

  it('lists every problem when the form is sent empty', async () => {
    renderRegister();
    submit();

    expect(await screen.findByText('Enter your first name')).toBeOnTheScreen();
    expect(screen.getByText('Username must be at least 3 characters')).toBeOnTheScreen();
    expect(screen.getByText('Enter a valid email address')).toBeOnTheScreen();
    expect(screen.getByText('Password must be at least 6 characters')).toBeOnTheScreen();
    expect(navigate).not.toHaveBeenCalled();
  });

  it('checks the email address', async () => {
    renderRegister();
    fill({Email: 'not-an-email'});
    submit();

    expect(await screen.findByText('Enter a valid email address')).toBeOnTheScreen();
    expect(screen.queryByText('Enter your first name')).not.toBeOnTheScreen();
  });

  it('checks that both passwords are the same', async () => {
    renderRegister();
    fill({'Confirm password': 'different'});
    submit();

    expect(await screen.findByText('Passwords do not match')).toBeOnTheScreen();
    expect(navigate).not.toHaveBeenCalled();
  });

  it('creates the account and sends the user to the login screen', async () => {
    const network = fakeNetwork([[/users\/add/, () => ({body: {id: 209}})]]);
    renderRegister();
    fill();
    submit();

    await waitFor(() => expect(navigate).toHaveBeenCalledWith('Login', {registered: true}));
    // The simulated sign-up request the brief asks for is still sent.
    await waitFor(() => expect(requested(network, /users\/add/)).toHaveLength(1));
  });

  it('does not allow a username that is already taken, whatever its letter case', async () => {
    renderRegister();
    fill();
    submit();
    await waitFor(() => expect(navigate).toHaveBeenCalledTimes(1));

    navigate.mockClear();
    screen.unmount();
    renderRegister();
    fill({Username: 'ADA'});
    submit();

    expect(await screen.findByText('That username is already taken')).toBeOnTheScreen();
    expect(navigate).not.toHaveBeenCalled();
  });

  it('lets the new user log in straight away with the account they created', async () => {
    const store = makeStore();
    renderRegister(store);
    fill();
    submit();
    await waitFor(() => expect(navigate).toHaveBeenCalledTimes(1));
    screen.unmount();

    // The server login is never used for this account: no network route exists for it.
    const network = fakeNetwork([]);
    renderWithProviders(
      <LoginScreen
        route={{key: 'Login', name: 'Login', params: {registered: true}} as never}
        navigation={{navigate} as never}
      />,
      {store},
    );
    fireEvent.changeText(screen.getByLabelText('Username'), 'ada');
    fireEvent.changeText(screen.getByLabelText('Password'), 'secret123');
    fireEvent.press(screen.getByText('Log in'));

    await waitFor(() => expect(store.getState().auth.status).toBe('signedIn'));
    expect(store.getState().auth.user).toMatchObject({
      username: 'ada',
      firstName: 'Ada',
      email: 'ada@example.com',
      source: 'local',
    });
    expect(requested(network, /auth\/login/)).toHaveLength(0);
  });
});
