/* eslint-env jest */
require('react-native-gesture-handler/jestSetup.js');
require('react-native-gesture-handler/jest-setup/disableRootViewCheck.js');

jest.mock('react-native-worklets', () =>
  require('react-native-worklets/src/mock')
);

require('react-native-reanimated').setUpTests();
