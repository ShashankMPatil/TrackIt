const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Basic optimization without complex minifier config
config.transformer.minifierConfig = {
  keep_fnames: false,
};

module.exports = config;