const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// Block Metro from crawling backend Java files, Maven folders, build targets, and logs
config.resolver.blockList = [
  /.*[\/\\]backend[\/\\].*/,
  /.*[\/\\]target[\/\\].*/,
  /.*[\/\\]apache-maven-.*[\/\\].*/,
  /.*\.log$/,
];

// Restrict Metro file watcher strictly to the mobile directory only
config.watchFolders = [__dirname];

module.exports = config;
