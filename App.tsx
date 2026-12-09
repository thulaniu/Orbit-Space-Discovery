/**
 * Orbit - React Native Space & Science Discovery App
 * Root component with Redux store and navigation
 */

import React, { useEffect } from 'react';
import { StatusBar } from 'react-native';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { store } from './src/app/store';
import { RootNavigator } from './src/navigation/RootNavigator';
import { useAppDispatch } from './src/app/hooks';
import { setAuthFromKeychain } from './src/app/slices/authSlice';
import { setFavorites } from './src/app/slices/favoritesSlice';
import { asyncStorageService } from './src/services/storage/asyncStorageService';
import { keychainService } from './src/services/storage/keychainService';

/**
 * App bootstrapper - Restores auth and favorites on startup
 */
function AppBootstrapper() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const bootstrapApp = async () => {
      try {
        // Restore auth token from Keychain
        const credentials = await keychainService.getCredentials();
        if (credentials) {
          dispatch(setAuthFromKeychain(credentials));
        }

        // Restore favorites from AsyncStorage
        const favorites = await asyncStorageService.getFavorites();
        dispatch(setFavorites(favorites));
      } catch (error) {
        console.error('[Bootstrap] Failed to restore app state:', error);
      }
    };

    bootstrapApp();
  }, [dispatch]);

  return (
    <>
      <StatusBar barStyle="dark-content" />
      <RootNavigator />
    </>
  );
}

function App() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <AppBootstrapper />
      </SafeAreaProvider>
    </Provider>
  );
}

export default App;
