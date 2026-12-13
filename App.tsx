
import React from 'react';
import { StatusBar } from 'react-native';

import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import AppNavigator from './src/navigation/AppNavigator';
import { AuthProvider } from './src/context/AuthContext';
import { RideProvider } from './src/context/RideContext';

function App() {
  return (
<SafeAreaProvider>
  <AuthProvider>
    <RideProvider>
      <NavigationContainer>
        <StatusBar barStyle="dark-content" />
        <AppNavigator />
      </NavigationContainer>
    </RideProvider>
  </AuthProvider>
</SafeAreaProvider>
  );
}

export default App;
