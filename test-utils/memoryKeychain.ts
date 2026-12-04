// A Keychain that remembers what is saved, so tests can sign up and then log
// in. Use it with: jest.mock('react-native-keychain', () =>
//   require('../test-utils/memoryKeychain').keychainMock);

const saved: Record<string, string> = {};

export const keychainMock = {
  setGenericPassword: jest.fn(
    (_user: string, password: string, options?: {service?: string}) => {
      saved[options?.service ?? ''] = password;
      return Promise.resolve(true);
    },
  ),
  getGenericPassword: jest.fn((options?: {service?: string}) => {
    const password = saved[options?.service ?? ''];
    return Promise.resolve(password ? {username: 'saved', password} : false);
  }),
  resetGenericPassword: jest.fn((options?: {service?: string}) => {
    delete saved[options?.service ?? ''];
    return Promise.resolve(true);
  }),
};

// Forget everything that was saved (call this before each test).
export function resetKeychain() {
  Object.keys(saved).forEach(key => delete saved[key]);
}
