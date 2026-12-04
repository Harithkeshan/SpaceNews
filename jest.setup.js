/* eslint-env jest */
jest.mock('react-native-keychain', () => ({
  setGenericPassword: jest.fn(() => Promise.resolve(true)),
  getGenericPassword: jest.fn(() => Promise.resolve(false)),
  resetGenericPassword: jest.fn(() => Promise.resolve(true)),
}));
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(() => Promise.resolve(null)),
    setItem: jest.fn(() => Promise.resolve()),
  },
}));
jest.mock('@react-native-vector-icons/feather', () => {
  const {Text} = require('react-native');
  return {Feather: ({name}) => <Text>{name}</Text>};
});
// The real WebView is native code. A plain View stands in for every test that
// does not need to look inside it (the reader's own test brings its own).
jest.mock('react-native-webview', () => {
  const {View} = require('react-native');
  return {__esModule: true, WebView: View, default: View};
});
