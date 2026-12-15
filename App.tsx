/**
 * Orbit - React Native Space & Science Discovery App
 * Root component with Redux store and navigation
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, AppState, StatusBar, StyleSheet, View } from 'react-native';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { store } from './src/app/store';
import { RootNavigator } from './src/navigation/RootNavigator';
import { useAppDispatch, useAppSelector } from './src/app/hooks';
import { logout, setAuthFromKeychain } from './src/app/slices/authSlice';
import { setFavorites } from './src/app/slices/favoritesSlice';
import { asyncStorageService } from './src/services/storage/asyncStorageService';
import { keychainService } from './src/services/storage/keychainService';
import { ErrorState, LoadingState } from './src/components/LoadingState';
import { validateDummyJSONSession } from './src/services/api/authApi';

/**
 * App bootstrapper - Restores auth and favorites on startup
 */
function AppBootstrapper() {
  const dispatch = useAppDispatch();
  const auth = useAppSelector((state) => state.auth);
  const favorites = useAppSelector((state) => state.favorites.items);
  const favoritesRef = useRef(favorites);
  favoritesRef.current = favorites;
  const [storageStatus, setStorageStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [sessionStatus, setSessionStatus] = useState<'loading' | 'ready' | 'error'>('loading');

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

  const restoreSession = useCallback(async () => {
    setSessionStatus('loading');
    try {
      const credentials = await keychainService.getCredentials();
      if (credentials) {
        const valid = await validateDummyJSONSession(credentials.token, credentials.user.id);
        if (valid) {
          dispatch(setAuthFromKeychain(credentials));
        } else {
          await keychainService.clearCredentials();
          dispatch(logout());
          Alert.alert('Session expired', 'Please sign in again.');
        }
      }
      setSessionStatus('ready');
    } catch (error) {
      console.error('[Bootstrap] Session validation failed:', error);
      setSessionStatus('error');
    }
  }, [dispatch]);

  useEffect(() => {
    restoreSession();
    restoreFavorites();
  }, [restoreSession, restoreFavorites]);

  useEffect(() => {
    if (!auth.token || !auth.user) return;
    const token = auth.token;
    const userId = auth.user.id;
    let active = true;
    let checking = false;
    let notified = false;
    const check = async () => {
      if (checking || AppState.currentState !== 'active') return;
      checking = true;
      try {
        const valid = await validateDummyJSONSession(token, userId);
        if (!active || store.getState().auth.token !== token) return;
        if (!valid) {
          await keychainService.clearCredentials();
          if (!active || store.getState().auth.token !== token) return;
          dispatch(logout());
          Alert.alert('Session expired', 'Please sign in again.');
        } else {
          notified = false;
        }
      } catch (error) {
        console.error('[Session] Could not verify session:', error);
        if (active && !notified) {
          notified = true;
          Alert.alert('Session check unavailable', 'Check your connection. Orbit will retry while the app is open.');
        }
      } finally {
        checking = false;
      }
    };
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'active') check();
    });
    const timer = setInterval(check, 60000);
    return () => {
      active = false;
      listener.remove();
      clearInterval(timer);
    };
  }, [auth.token, auth.user, dispatch]);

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
      {storageStatus === 'ready' && sessionStatus === 'ready' ? <RootNavigator /> : (
        <View style={styles.loadingContainer}>
          {storageStatus === 'error'
            ? <ErrorState message="Could not load saved discoveries." onRetry={restoreFavorites} />
            : sessionStatus === 'error'
              ? <ErrorState message="Could not verify your session. Check your connection." onRetry={restoreSession} />
              : <LoadingState message="Loading your Orbit session..." />}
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
