/**
 * Orbit - React Native Space & Science Discovery App
 * Root component with Redux store and navigation
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, StatusBar, StyleSheet, View } from 'react-native';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { store } from './src/app/store';
import { RootNavigator } from './src/navigation/RootNavigator';
import { useAppDispatch, useAppSelector } from './src/app/hooks';
import { setAuthFromKeychain } from './src/app/slices/authSlice';
import { setFavorites } from './src/app/slices/favoritesSlice';
import { asyncStorageService } from './src/services/storage/asyncStorageService';
import { keychainService } from './src/services/storage/keychainService';
import { ErrorState, LoadingState } from './src/components/LoadingState';

/**
 * App bootstrapper - Restores auth and favorites on startup
 */
function AppBootstrapper() {
  const dispatch = useAppDispatch();
  const favorites = useAppSelector((state) => state.favorites.items);
  const favoritesRef = useRef(favorites);
  favoritesRef.current = favorites;
  const [storageStatus, setStorageStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  const restoreFavorites = useCallback(async () => {
    setStorageStatus('loading');
    try {
      const saved = await asyncStorageService.getFavorites();
      dispatch(setFavorites(saved));
      setStorageStatus('ready');
    } catch (error) {
      console.error('[Bootstrap] Failed to restore favorites:', error);
      setStorageStatus('error');
    }
  }, [dispatch]);

  useEffect(() => {
    const bootstrapApp = async () => {
      try {
        // Restore auth token from Keychain
        const credentials = await keychainService.getCredentials();
        if (credentials) {
          dispatch(setAuthFromKeychain(credentials));
        }

      } catch (error) {
        console.error('[Bootstrap] Failed to restore app state:', error);
      }
      await restoreFavorites();
    };

    bootstrapApp();
  }, [dispatch, restoreFavorites]);

  useEffect(() => {
    if (storageStatus !== 'ready') return;
    const save = () => {
      asyncStorageService.saveFavorites(favoritesRef.current).catch((error: unknown) => {
        console.error('[Storage] Failed to save favorites:', error);
        Alert.alert('Could not save favorites', 'Your changes could not be saved.', [
          { text: 'Retry', onPress: save },
          { text: 'OK' },
        ]);
      });
    };
    save();
  }, [favorites, storageStatus]);

  return (
    <>
      <StatusBar barStyle="dark-content" />
      {storageStatus === 'ready' ? <RootNavigator /> : (
        <View style={styles.loadingContainer}>
          {storageStatus === 'loading'
            ? <LoadingState message="Loading saved discoveries..." />
            : <ErrorState message="Could not load saved discoveries." onRetry={restoreFavorites} />}
        </View>
      )}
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

const styles = StyleSheet.create({
  loadingContainer: { flex: 1 },
});

export default App;
