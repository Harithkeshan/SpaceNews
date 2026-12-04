import AsyncStorage from '@react-native-async-storage/async-storage';
import {clearSession, loadSession, saveSession} from '../src/features/auth/tokenStorage';
import {keychainMock, resetKeychain} from '../test-utils/memoryKeychain';

jest.mock('react-native-keychain', () =>
  require('../test-utils/memoryKeychain').keychainMock,
);

const session = {
  token: 'secret-access-token',
  user: {id: 1, username: 'emilys', firstName: 'Emily'},
};

const SERVICE = 'spacenews.session';

describe('token storage', () => {
  beforeEach(() => {
    resetKeychain();
    jest.clearAllMocks();
  });

  it('keeps the session in the secure Keychain under its own service name', async () => {
    await saveSession(session);

    expect(keychainMock.setGenericPassword).toHaveBeenCalledTimes(1);
    const options = keychainMock.setGenericPassword.mock.calls[0][2];
    expect(options).toEqual({service: SERVICE});
  });

  it('never puts the token in AsyncStorage, which is not secure', async () => {
    await saveSession(session);
    await loadSession();
    await clearSession();

    expect(AsyncStorage.setItem).not.toHaveBeenCalled();
    expect(AsyncStorage.getItem).not.toHaveBeenCalled();
  });

  it('gives back the saved session, so the user stays signed in after a restart', async () => {
    await saveSession(session);
    expect(await loadSession()).toEqual(session);
  });

  it('has no session when nobody signed in', async () => {
    expect(await loadSession()).toBeNull();
  });

  it('forgets the session when the user logs out', async () => {
    await saveSession(session);
    await clearSession();

    expect(keychainMock.resetGenericPassword).toHaveBeenCalledWith({service: SERVICE});
    expect(await loadSession()).toBeNull();
  });

  it('ignores saved data that is damaged or incomplete instead of signing the user in', async () => {
    const save = (text: string) =>
      keychainMock.setGenericPassword('session', text, {service: SERVICE});

    await save('not json');
    expect(await loadSession()).toBeNull();

    await save(JSON.stringify({token: 'x'}));
    expect(await loadSession()).toBeNull();

    await save(JSON.stringify({user: session.user}));
    expect(await loadSession()).toBeNull();
  });
});
