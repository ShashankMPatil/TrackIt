const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Enable tree shaking and minification
config.transformer.minifierConfig = {
  ecma: 8,
  keep_fnames: false,
  module: true,
  mangle: {
    module: true,
    keep_fnames: false,
  },
  compress: {
    module: true,
  },
  output: {
    ascii_only: true,
    quote_keys: false,
    wrap_iife: false,
  },
  sourceMap: false,
  toplevel: false,
  warnings: false,
  ie8: false,
  keep_fnames: false,
};

// Optimize bundle size
config.serializer.customSerializer = undefined;
config.resolver.platforms = ['android', 'ios', 'web'];

module.exports = config;