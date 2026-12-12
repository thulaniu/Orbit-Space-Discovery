/**
 * Keychain service - Secure token storage for Android
 * Uses react-native-keychain for Android Keystore encryption
 */

import * as Keychain from 'react-native-keychain';
import { User } from '../../types';

interface KeychainCredentials {
  user: User;
  token: string;
}

const KEYCHAIN_SERVICE = 'com.orbit.auth';

export const keychainService = {
  /**
   * Save authentication token and user to Keychain (Android Keystore)
   * Never store in AsyncStorage
   */
  async saveCredentials(credentials: KeychainCredentials): Promise<void> {
    try {
      const payload = JSON.stringify(credentials);
      await Keychain.setGenericPassword(credentials.user.username, payload, {
        service: KEYCHAIN_SERVICE,
      });
      console.log('[Keychain] Credentials saved securely');
    } catch (error) {
      console.error('[Keychain] Save failed:', error);
      throw new Error('Failed to save credentials to secure storage');
    }
  },

  /**
   * Retrieve authentication credentials from Keychain
   */
  async getCredentials(): Promise<KeychainCredentials | null> {
    try {
      const result = await Keychain.getGenericPassword({
        service: KEYCHAIN_SERVICE,
      });

      if (result && result.password) {
        const credentials = JSON.parse(result.password) as KeychainCredentials;
        if (typeof credentials.token !== 'string' || !credentials.token.trim() || !credentials.user) {
          console.warn('[Keychain] Saved session is incomplete; please sign in again.');
          return null;
        }
        console.log('[Keychain] Credentials retrieved from secure storage');
        return credentials;
      }

      console.log('[Keychain] No credentials found');
      return null;
    } catch (error) {
      console.error('[Keychain] Retrieval failed:', error);
      return null;
    }
  },

  /**
   * Delete authentication credentials from Keychain
   * Called on logout
   */
  async clearCredentials(): Promise<void> {
    try {
      await Keychain.resetGenericPassword({
        service: KEYCHAIN_SERVICE,
      });
      console.log('[Keychain] Credentials cleared from secure storage');
    } catch (error) {
      console.error('[Keychain] Clear failed:', error);
      throw new Error('Failed to clear credentials from secure storage');
    }
  },
};
