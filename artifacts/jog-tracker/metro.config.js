const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

config.resolver.blockList = [
  /node_modules\/\.pnpm\/stats-gl[^/]*\/node_modules\/stats-gl_tmp[^/]*\/.*/,
  /node_modules\/stats-gl_tmp.*/,
];

module.exports = config;
