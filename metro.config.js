// Learn more https://docs.expo.dev/guides/monorepos
const { getDefaultConfig } = require('expo/metro-config');

// Find the project and workspace directories.
const projectRoot = __dirname;

const config = getDefaultConfig(projectRoot);

module.exports = config;
