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
  NativeModules,
  Platform,
} from 'react-native';
import { Camera, Image as ImageIcon } from 'react-native-feather';
import { launchImageLibrary, ImageLibraryOptions } from 'react-native-image-picker';
import { theme } from '../theme';
import { savePhoto } from '../services/storage/photoStorage';

interface PhotoAttachmentButtonProps {
  onPhotoSelected: (photoUri: string) => void;
  compact?: boolean;
  disabled?: boolean;
  dark?: boolean;
}

export const PhotoAttachmentButton: React.FC<PhotoAttachmentButtonProps> = ({
  onPhotoSelected,
  compact = false,
  disabled = false,
  dark = false,
}) => {
  const [loading, setLoading] = useState(false);

  const handlePickPhoto = async () => {
    try {
      setLoading(true);
      const options: ImageLibraryOptions = {
        mediaType: 'photo',
        maxHeight: 2000,
        maxWidth: 2000,
        quality: 0.8,
        includeBase64: false,
      };

      const response = await launchImageLibrary(options);
      if (response.didCancel) return;
      let asset = response.assets?.[0];
      if (response.errorCode) {
        const picker: { open: () => Promise<{ uri: string; type?: string } | null> } | undefined = NativeModules.OrbitPhotoPicker;
        if (Platform.OS === 'android' && response.errorMessage?.includes('No Activity found to handle Intent') && picker) {
          const selected = await picker.open();
          if (!selected) return;
          asset = selected;
        } else {
          Alert.alert('Error', response.errorMessage || 'Failed to pick photo');
          return;
        }
      }
      if (!asset?.uri) {
        Alert.alert('Error', 'The selected photo could not be opened.');
        return;
      }
      onPhotoSelected(await savePhoto(asset.uri, asset.type));
    } catch (error) {
      console.error('Photo picker error:', error);
      Alert.alert('Error', 'Failed to attach the photo. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (compact) {
    return (
      <TouchableOpacity
        style={[styles.compactButton, disabled && styles.disabled]}
        onPress={handlePickPhoto}
        disabled={disabled || loading}
        accessibilityRole="button"
        accessibilityLabel="Add photo"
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
      style={[styles.button, dark && styles.darkButton, disabled && styles.disabled]}
      onPress={handlePickPhoto}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel="Add photo"
    >
      {loading ? (
        <ActivityIndicator size="small" color={theme.colors.primary} />
      ) : (
        <>
          <Camera size={20} color={dark ? theme.colors.highlight : theme.colors.primary} />
          <Text style={[styles.buttonText, dark && styles.darkButtonText]}>Add Photo</Text>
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
  darkButton: {
    backgroundColor: theme.colors.backgroundSecondary,
    borderColor: theme.colors.border,
  },
  darkButtonText: {
    color: theme.colors.highlight,
  },
});
