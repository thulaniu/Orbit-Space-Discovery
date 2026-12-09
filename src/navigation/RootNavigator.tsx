/**
 * Root Navigator
 * Conditionally renders Auth or App navigation based on authentication state
 */

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { useAppSelector } from '../app/hooks';
import { AuthNavigator } from './AuthNavigator';
import { AppNavigator } from './AppNavigator';

export const RootNavigator = () => {
  const isAuthenticated = useAppSelector((state) => state.auth.user !== null);

  return (
    <NavigationContainer>
      {isAuthenticated ? <AppNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
};
