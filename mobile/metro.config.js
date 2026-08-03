const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

const config = getDefaultConfig(__dirname);

// Block Metro from crawling backend Java files, Maven folders, build targets, and logs
config.resolver.blockList = [
  /.*[\/\\]backend[\/\\].*/,
  /.*[\/\\]target[\/\\].*/,
  /.*[\/\\]apache-maven-.*[\/\\].*/,
  /.*\.log$/,
];

// Restrict Metro file watcher strictly to the mobile directory
config.watchFolders = [path.resolve(__dirname)];

module.exports = config;
