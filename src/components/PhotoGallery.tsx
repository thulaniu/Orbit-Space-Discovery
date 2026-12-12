/**
 * PhotoGallery Component
 * Display and manage attached photos for a favorite
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  Modal,
  Pressable,
  Alert,
  Dimensions,
} from 'react-native';
import { X, Plus, Trash2 } from 'react-native-feather';
import { theme } from '../theme';

interface PhotoGalleryProps {
  photoUrls?: string[];
  onAddPhoto?: () => void;
  onRemovePhoto?: (photoUrl: string) => void;
  onPhotoPress?: (photoUrl: string) => void;
  compact?: boolean;
  dark?: boolean;
}

export const PhotoGallery: React.FC<PhotoGalleryProps> = ({
  photoUrls = [],
  onAddPhoto,
  onRemovePhoto,
  onPhotoPress: _onPhotoPress,
  compact = false,
  dark = false,
}) => {
  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewIndex, setPreviewIndex] = useState(0);

  if (!photoUrls || photoUrls.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        {onAddPhoto ? (
          <TouchableOpacity style={styles.addPhotoButton} onPress={onAddPhoto}>
            <Plus size={20} color={theme.colors.primary} />
            <Text style={styles.addPhotoText}>Add Photos</Text>
          </TouchableOpacity>
        ) : (
          <Text style={dark ? styles.darkEmptyText : styles.emptyText}>No photos attached yet.</Text>
        )}
      </View>
    );
  }

  const handleRemovePhoto = (photoUrl: string) => {
    Alert.alert(
      'Remove Photo',
      'Are you sure you want to remove this photo?',
      [
        { text: 'Cancel', onPress: () => {}, style: 'cancel' },
        {
          text: 'Remove',
          onPress: () => onRemovePhoto?.(photoUrl),
          style: 'destructive',
        },
      ]
    );
  };

  const handlePhotoPress = (index: number) => {
    setPreviewIndex(index);
    setPreviewVisible(true);
  };

  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <View style={styles.compactHeader}>
          <Text style={[styles.compactTitle, dark && styles.darkCompactTitle]}>
            📸 {photoUrls.length} photo{photoUrls.length !== 1 ? 's' : ''}
          </Text>
          {onAddPhoto && (
            <TouchableOpacity onPress={onAddPhoto}>
              <Plus size={16} color={theme.colors.primary} />
            </TouchableOpacity>
          )}
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.compactScroll}
        >
          {photoUrls.map((photoUrl, index) => (
            <Pressable
              key={photoUrl}
              onPress={() => handlePhotoPress(index)}
              style={styles.compactPhotoWrapper}
              accessibilityRole="button"
              accessibilityLabel={`Preview photo ${index + 1}`}
            >
              <Image
                source={{ uri: photoUrl }}
                style={styles.compactPhoto}
              />
            </Pressable>
          ))}
        </ScrollView>
        <PhotoPreviewModal
          photoUrls={photoUrls}
          initialIndex={previewIndex}
          visible={previewVisible}
          onClose={() => setPreviewVisible(false)}
          onRemovePhoto={onRemovePhoto ? handleRemovePhoto : undefined}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {!dark && <View style={styles.header}>
        <Text style={styles.title}>
          📸 Photos ({photoUrls.length})
        </Text>
        {onAddPhoto && <TouchableOpacity onPress={onAddPhoto}>
          <Plus size={20} color={theme.colors.primary} />
        </TouchableOpacity>}
      </View>}

      <View style={styles.gridContainer}>
        {photoUrls.map((photoUrl, index) => (
          <View key={photoUrl} style={styles.photoCardWrapper}>
            <Pressable
              onPress={() => handlePhotoPress(index)}
              style={styles.photoCard}
              accessibilityRole="button"
              accessibilityLabel={`Preview photo ${index + 1}`}
            >
              <Image
                source={{ uri: photoUrl }}
                style={styles.photo}
              />
            </Pressable>
            {onRemovePhoto && <TouchableOpacity
              style={styles.deleteButton}
              onPress={() => handleRemovePhoto(photoUrl)}
              accessibilityRole="button"
              accessibilityLabel={`Remove photo ${index + 1}`}
            >
              <Trash2 size={16} color={theme.colors.error} />
            </TouchableOpacity>}
          </View>
        ))}
      </View>

      <PhotoPreviewModal
        photoUrls={photoUrls}
        initialIndex={previewIndex}
        visible={previewVisible}
        onClose={() => setPreviewVisible(false)}
        onRemovePhoto={onRemovePhoto ? handleRemovePhoto : undefined}
      />
    </View>
  );
};

interface PhotoPreviewModalProps {
  photoUrls: string[];
  initialIndex: number;
  visible: boolean;
  onClose: () => void;
  onRemovePhoto?: (photoUrl: string) => void;
}

const PhotoPreviewModal: React.FC<PhotoPreviewModalProps> = ({
  photoUrls,
  initialIndex,
  visible,
  onClose,
  onRemovePhoto,
}) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);

  useEffect(() => {
    if (visible) setCurrentIndex(initialIndex);
  }, [initialIndex, visible]);

  const handleEndReached = (event: import('react-native').NativeSyntheticEvent<import('react-native').NativeScrollEvent>) => {
    const contentOffsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(contentOffsetX / Dimensions.get('window').width);
    setCurrentIndex(index);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.previewContainer}>
        <TouchableOpacity
          style={styles.previewClose}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Close photo preview"
        >
          <X size={28} color={theme.colors.white} />
        </TouchableOpacity>

        <ScrollView
          key={`${initialIndex}-${visible}`}
          horizontal
          pagingEnabled
          contentOffset={{ x: initialIndex * Dimensions.get('window').width, y: 0 }}
          scrollEventThrottle={16}
          onMomentumScrollEnd={handleEndReached}
          style={styles.previewScroll}
        >
          {photoUrls.map((photoUrl) => (
            <View key={photoUrl} style={styles.previewImageWrapper}>
              <Image
                source={{ uri: photoUrl }}
                style={styles.previewImage}
                resizeMode="contain"
              />
            </View>
          ))}
        </ScrollView>

        <View style={styles.previewFooter}>
          <Text style={styles.previewCounter}>
            {currentIndex + 1} / {photoUrls.length}
          </Text>
          {onRemovePhoto && <TouchableOpacity
            style={styles.previewDeleteButton}
            onPress={() => {
              onRemovePhoto?.(photoUrls[currentIndex]);
              onClose();
            }}
            accessibilityRole="button"
            accessibilityLabel="Remove previewed photo"
          >
            <Trash2 size={20} color={theme.colors.error} />
            <Text style={styles.previewDeleteText}>Remove</Text>
          </TouchableOpacity>}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  emptyContainer: {
    paddingVertical: theme.spacing.md,
    alignItems: 'center',
  },
  emptyText: {
    ...theme.textStyles.bodySecondary,
    color: theme.colors.gray600,
  },
  darkEmptyText: {
    ...theme.textStyles.bodySecondary,
  },
  addPhotoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.primary,
    borderRadius: theme.borderRadius.md,
  },
  addPhotoText: {
    color: theme.colors.primary,
    fontWeight: '600' as const,
    fontSize: theme.typography.fontSizes.base,
  },
  container: {
    marginVertical: theme.spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  title: {
    fontSize: theme.typography.fontSizes.base,
    fontWeight: '600' as const,
    color: theme.colors.gray900,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.md,
  },
  photoCardWrapper: {
    position: 'relative',
    width: '46%',
  },
  photoCard: {
    backgroundColor: theme.colors.gray200,
    borderRadius: theme.borderRadius.md,
    overflow: 'hidden',
    aspectRatio: 1,
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  deleteButton: {
    position: 'absolute',
    top: theme.spacing.sm,
    right: theme.spacing.sm,
    backgroundColor: theme.colors.white,
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.sm,
    ...theme.shadows.md,
  },
  compactContainer: {
    marginVertical: theme.spacing.md,
  },
  compactHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  compactTitle: {
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: '600' as const,
    color: theme.colors.gray900,
  },
  darkCompactTitle: {
    color: theme.colors.textPrimary,
  },
  compactScroll: {
    flexGrow: 0,
  },
  compactPhotoWrapper: {
    marginRight: theme.spacing.md,
  },
  compactPhoto: {
    width: 120,
    height: 120,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.gray200,
  },
  previewContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  previewClose: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 10,
    padding: theme.spacing.md,
  },
  previewScroll: {
    flex: 1,
  },
  previewImageWrapper: {
    width: Dimensions.get('window').width,
    height: Dimensions.get('window').height,
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  previewFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
  },
  previewCounter: {
    color: theme.colors.white,
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: '600' as const,
  },
  previewDeleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    borderRadius: theme.borderRadius.md,
  },
  previewDeleteText: {
    color: theme.colors.error,
    fontWeight: '600' as const,
    fontSize: theme.typography.fontSizes.sm,
  },
});
