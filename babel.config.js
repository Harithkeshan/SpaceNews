module.exports = {
  presets: ['module:@react-native/babel-preset'],
  // Needed for `export * as ns from '...'` syntax used by zod v4.
  plugins: ['@babel/plugin-transform-export-namespace-from'],
};
