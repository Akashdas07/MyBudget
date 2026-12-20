const path = require('path');

module.exports = {
  dependencies: {
    'react-native-sqlite-storage': {
      platforms: {
        android: {sourceDir: path.join(__dirname, 'android/sqlite-storage')},
      },
    },
  },
};
