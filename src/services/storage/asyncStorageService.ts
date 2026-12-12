/**
 * AsyncStorage service - Persistent storage for favorites, preferences, chat history
 * Placeholder implementation - will be replaced with @react-native-async-storage/async-storage
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Favorite, PreferencesState } from '../../types';
import { removeOwnedPhoto } from './photoStorage';

const FAVORITES_STORAGE_KEY = 'orbit_favorites';
let pendingFavoritesWrite: Promise<void> = Promise.resolve();

export const asyncStorageService = {
  /**
   * Save favorites to AsyncStorage
   */
  async saveFavorites(favorites: Favorite[]): Promise<void> {
    const data = JSON.stringify(favorites);
    pendingFavoritesWrite = pendingFavoritesWrite.catch(() => undefined)
      .then(async () => {
        const previousData = await AsyncStorage.getItem(FAVORITES_STORAGE_KEY);
        const previous: Favorite[] = previousData ? JSON.parse(previousData) : [];
        await AsyncStorage.setItem(FAVORITES_STORAGE_KEY, data);
        const currentPhotos = new Set(favorites.flatMap((favorite) => favorite.photoUrls || []));
        const removedPhotos = new Set(previous.flatMap((favorite) => favorite.photoUrls || [])
          .filter((uri) => !currentPhotos.has(uri)));
        for (const uri of removedPhotos) {
          try {
            await removeOwnedPhoto(uri);
          } catch (error) {
            console.warn('[Storage] Failed to remove an unused photo:', error);
          }
        }
      });
    return pendingFavoritesWrite;
  },

  /**
   * Load favorites from AsyncStorage
   */
  async getFavorites(): Promise<Favorite[]> {
    await pendingFavoritesWrite;
    const data = await AsyncStorage.getItem(FAVORITES_STORAGE_KEY);
    if (data === null) return [];
    const parsed: unknown = JSON.parse(data);
    if (!Array.isArray(parsed)) throw new Error('Invalid saved favorites');
    return parsed as Favorite[];
  },

  /**
   * Save preferences to AsyncStorage
   */
  async savePreferences(_preferences: PreferencesState): Promise<void> {
    try {
      // TODO: Implement with AsyncStorage
      // await AsyncStorage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(preferences));
      console.log('[AsyncStorage] Preferences saved (MOCK)');
    } catch (error) {
      console.error('[AsyncStorage] Save preferences failed:', error);
      throw error;
    }
  },

  /**
   * Load preferences from AsyncStorage
   */
  async getPreferences(): Promise<PreferencesState | null> {
    try {
      // TODO: Implement with AsyncStorage
      // const data = await AsyncStorage.getItem(STORAGE_KEYS.PREFERENCES);
      // return data ? JSON.parse(data) : null;
      console.log('[AsyncStorage] Preferences loaded (MOCK)');
      return null;
    } catch (error) {
      console.error('[AsyncStorage] Get preferences failed:', error);
      return null;
    }
  },

  /**
   * Clear all data
   */
  async clearAll(): Promise<void> {
    try {
      // TODO: Implement with AsyncStorage
      // await AsyncStorage.multiRemove([
      //   STORAGE_KEYS.FAVORITES,
      //   STORAGE_KEYS.PREFERENCES,
      //   STORAGE_KEYS.CHAT_HISTORY,
      // ]);
      console.log('[AsyncStorage] All data cleared (MOCK)');
    } catch (error) {
      console.error('[AsyncStorage] Clear failed:', error);
      throw error;
    }
  },
};
