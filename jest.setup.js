
/* eslint-env jest */

jest.mock('react-native-webview', () => {
  const React = require('react');
  const { View } = require('react-native');

  return {
    WebView: props =>
      React.createElement(View, props, props.children),
  };
});
