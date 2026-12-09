/**
 * PhotoAttachmentButton Component
 * Handle image selection with permissions and integration with react-native-image-picker
 */

import React, { useState } from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Camera, Image as ImageIcon } from 'react-native-feather';
import { launchImageLibrary, ImageLibraryOptions } from 'react-native-image-picker';
import { request, PERMISSIONS, RESULTS } from 'react-native-permissions';
import { Platform } from 'react-native';
import { theme } from '../theme';

interface PhotoAttachmentButtonProps {
  onPhotoSelected: (photoUri: string) => void;
  compact?: boolean;
  disabled?: boolean;
}

export const PhotoAttachmentButton: React.FC<PhotoAttachmentButtonProps> = ({
  onPhotoSelected,
  compact = false,
  disabled = false,
}) => {
  const [loading, setLoading] = useState(false);

  const requestPhotoPermission = async (): Promise<boolean> => {
    try {
      const permission =
        Platform.OS === 'android'
          ? PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE
          : PERMISSIONS.IOS.PHOTO_LIBRARY;

      const result = await request(permission);

      if (result === RESULTS.GRANTED) {
        return true;
      } else if (result === RESULTS.DENIED) {
        Alert.alert(
          'Permission Required',
          'Please grant photo library access to attach photos.'
        );
        return false;
      } else if (result === RESULTS.BLOCKED) {
        Alert.alert(
          'Permission Blocked',
          'Photo library permission is blocked. Please enable it in Settings.',
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Open Settings',
              onPress: () => {
                // Note: In a real app, you might use react-native-app-settings
                // For now, we just alert the user
                Alert.alert(
                  'Settings',
                  'Go to Settings > App > Permissions > Photos'
                );
              },
            },
          ]
        );
        return false;
      }

      return false;
    } catch (error) {
      console.error('Permission request error:', error);
      Alert.alert('Error', 'Failed to request photo permission');
      return false;
    }
  };

  const handlePickPhoto = async () => {
    try {
      setLoading(true);

      // Request permission first
      const hasPermission = await requestPhotoPermission();
      if (!hasPermission) {
        setLoading(false);
        return;
      }

      const options: ImageLibraryOptions = {
        mediaType: 'photo',
        maxHeight: 2000,
        maxWidth: 2000,
        quality: 0.8,
        includeBase64: false,
      };

      launchImageLibrary(options, (response) => {
        setLoading(false);

        if (response.didCancel) {
          // User cancelled
          return;
        }

        if (response.errorCode) {
          Alert.alert('Error', response.errorMessage || 'Failed to pick photo');
          return;
        }

        if (response.assets && response.assets.length > 0) {
          const asset = response.assets[0];
          if (asset.uri) {
            onPhotoSelected(asset.uri);
          }
        }
      });
    } catch (error) {
      setLoading(false);
      console.error('Photo picker error:', error);
      Alert.alert('Error', 'Failed to open photo picker');
    }
  };

  if (compact) {
    return (
      <TouchableOpacity
        style={[styles.compactButton, disabled && styles.disabled]}
        onPress={handlePickPhoto}
        disabled={disabled || loading}
      >
        {loading ? (
          <ActivityIndicator size="small" color={theme.colors.primary} />
        ) : (
          <ImageIcon size={16} color={theme.colors.primary} />
        )}
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={[styles.button, disabled && styles.disabled]}
      onPress={handlePickPhoto}
      disabled={disabled || loading}
    >
      {loading ? (
        <ActivityIndicator size="small" color={theme.colors.primary} />
      ) : (
        <>
          <Camera size={20} color={theme.colors.primary} />
          <Text style={styles.buttonText}>Attach Photo</Text>
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.primary,
    borderRadius: theme.borderRadius.md,
    backgroundColor: 'transparent',
  },
  compactButton: {
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.primary,
  },
  buttonText: {
    color: theme.colors.primary,
    fontWeight: '600' as const,
    fontSize: theme.typography.fontSizes.base,
  },
  disabled: {
    opacity: 0.5,
  },
});
