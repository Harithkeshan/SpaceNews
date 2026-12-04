module.exports = {
  preset: '@react-native/jest-preset',
  setupFiles: ['<rootDir>/jest.setup.js'],
  // The first run after installing a package converts it, which can be slow.
  testTimeout: 20000,
  // Redux packages and the HTML parser behind linkedom (used for the full
  // story text) ship ESM builds; let Babel transform them for Jest.
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@react-navigation|@reduxjs/toolkit|immer|react-redux|redux|redux-thunk|reselect|linkedom|css-select|boolbase|css-what|domhandler|domelementtype|domutils|dom-serializer|entities|nth-check|cssomnom|html-escaper|htmlparser2|uhyphen)/)',
  ],
};
