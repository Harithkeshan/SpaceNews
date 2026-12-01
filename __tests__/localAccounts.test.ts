import {loginLocal, registerLocalAccount} from '../src/features/auth/localAccounts';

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

const form = {
  firstName: 'Ada',
  username: 'ada',
  email: 'ada@example.com',
  password: 'secret123',
  confirmPassword: 'secret123',
};

describe('localAccounts', () => {
  beforeEach(() => {
    Object.keys(mockStore).forEach(k => delete mockStore[k]);
  });

  it('lets a registered user log in with the right password', async () => {
    await registerLocalAccount(form);
    const session = await loginLocal({username: 'ada', password: 'secret123'});
    expect(session?.user).toMatchObject({
      username: 'ada',
      firstName: 'Ada',
      email: 'ada@example.com',
      source: 'local',
    });
    expect(session?.token).toMatch(/^local\./);
  });

  it('matches the username without caring about letter case', async () => {
    await registerLocalAccount(form);
    const session = await loginLocal({username: 'ADA', password: 'secret123'});
    expect(session?.user.username).toBe('ada');
  });

  it('rejects a wrong password for a local account', async () => {
    await registerLocalAccount(form);
    await expect(
      loginLocal({username: 'ada', password: 'wrong-password'}),
    ).rejects.toThrow('Invalid credentials');
  });

  it('returns null for an unknown username so DummyJSON can be asked', async () => {
    await registerLocalAccount(form);
    expect(await loginLocal({username: 'emilys', password: 'emilyspass'})).toBeNull();
  });

  it('does not allow the same username twice', async () => {
    await registerLocalAccount(form);
    await expect(
      registerLocalAccount({...form, username: 'Ada'}),
    ).rejects.toThrow('That username is already taken');
  });

  it('never stores the password as plain text', async () => {
    await registerLocalAccount(form);
    const saved = Object.values(mockStore).join('');
    expect(saved).not.toContain('secret123');
  });
});
