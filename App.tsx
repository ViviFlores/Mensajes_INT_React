//rafc
import React from 'react'
import { Provider } from 'react-native-paper';
import { NavigationContainer } from '@react-navigation/native';
import { StackNavigator } from './src/navigation/StackNavigation';

const App = () => {
  return (
    <NavigationContainer>
      <Provider>
        <StackNavigator />
      </Provider>
    </NavigationContainer>
  )
}

export default App;
