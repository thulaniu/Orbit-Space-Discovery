/**
 * Favorites Screen - User's saved favorites with notes & photos (twist feature)
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
  Modal,
  ScrollView,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Trash2, X } from 'react-native-feather';
import { useSelector, useDispatch } from 'react-redux';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { theme } from '../../../theme';
import { setFavorites, removeFavorite } from '../../../app/slices/favoritesSlice';
import { EmptyState } from '../../../components/LoadingState';
import { DiscoveryCard } from '../../../components/DiscoveryCard';
import { PhotoGallery } from '../../../components/PhotoGallery';
import { RootState } from '../../../app/store';
import { Favorite } from '../../../types';

type FavoritesScreenProps = NativeStackScreenProps<any, 'FavoritesScreen'>;

const FAVORITES_STORAGE_KEY = 'orbit_favorites';

export const FavoritesScreen: React.FC<FavoritesScreenProps> = ({ navigation }) => {
  const dispatch = useDispatch();
  const favorites = useSelector((state: RootState) => state.favorites.items);
  const [refreshing, setRefreshing] = React.useState(false);
  const [previewItem, setPreviewItem] = useState<Favorite | null>(null);
  const [previewVisible, setPreviewVisible] = useState(false);

  const loadFavoritesFromStorage = React.useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem(FAVORITES_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        dispatch(setFavorites(parsed));
      }
    } catch (error) {
      console.error('Failed to load favorites from storage:', error);
    }
  }, [dispatch]);

  const saveFavoritesToStorage = React.useCallback(async () => {
    try {
      await AsyncStorage.setItem(
        FAVORITES_STORAGE_KEY,
        JSON.stringify(favorites)
      );
    } catch (error) {
      console.error('Failed to save favorites to storage:', error);
    }
  }, [favorites]);

  // Load favorites from AsyncStorage on mount
  useEffect(() => {
    loadFavoritesFromStorage();
  }, [loadFavoritesFromStorage]);

  // Save favorites to AsyncStorage whenever they change
  useEffect(() => {
    saveFavoritesToStorage();
  }, [saveFavoritesToStorage]);

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    try {
      await loadFavoritesFromStorage();
    } finally {
      setRefreshing(false);
    }
  }, [loadFavoritesFromStorage]);

  const handleDiscoveryPress = (item: Favorite) => {
    navigation.navigate('DetailsScreen', {
      itemId: item.id,
      source: item.source,
    });
  };

  const handleShowPreview = (item: Favorite) => {
    if (item.note || (item.photoUrls && item.photoUrls.length > 0)) {
      setPreviewItem(item);
      setPreviewVisible(true);
    }
  };

  const handleRemoveFavorite = (itemId: string) => {
    Alert.alert(
      'Remove Favorite',
      'Are you sure you want to remove this favorite?',
      [
        { text: 'Cancel', onPress: () => {}, style: 'cancel' },
        {
          text: 'Remove',
          onPress: () => {
            dispatch(removeFavorite(itemId));
          },
          style: 'destructive',
        },
      ]
    );
  };

  const renderItem = ({ item }: { item: Favorite }) => (
    <View style={styles.cardWrapper}>
      <DiscoveryCard
        item={item}
        onPress={() => handleDiscoveryPress(item)}
        isFavorite={true}
        variant="full"
      />
      <View style={styles.cardActions}>
        {(item.note || (item.photoUrls && item.photoUrls.length > 0)) && (
          <TouchableOpacity
            style={styles.noteIndicator}
            onPress={() => handleShowPreview(item)}
          >
            <Text style={styles.noteIndicatorText}>
              {item.note ? '📝 ' : ''}{item.photoUrls?.length ? `📸 ${item.photoUrls.length}` : ''}
            </Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleRemoveFavorite(item.id)}
        >
          <Trash2 size={16} color={theme.colors.error} />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderEmpty = () => (
    <EmptyState
      title="No favorites yet"
      message="Discover and save your favorite space discoveries"
    />
  );

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <View style={styles.header}>
        <Text style={styles.title}>My Favorites</Text>
        {favorites.length > 0 && (
          <Text style={styles.count}>{favorites.length} saved</Text>
        )}
      </View>

      <FlatList
        data={favorites}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={
          favorites.length === 0 ? styles.emptyContent : styles.listContent
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      />

      {/* Quick Preview Modal */}
      <Modal
        visible={previewVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setPreviewVisible(false)}
      >
        <SafeAreaView style={styles.previewContainer}>
          <View style={styles.previewHeader}>
            <Text style={styles.previewTitle}>Quick Preview</Text>
            <TouchableOpacity
              onPress={() => setPreviewVisible(false)}
            >
              <X size={24} color={theme.colors.gray900} />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.previewContent}
            showsVerticalScrollIndicator={false}
          >
            {previewItem?.note && (
              <View style={styles.previewSection}>
                <Text style={styles.previewSectionTitle}>📝 Note</Text>
                <View style={styles.previewNoteBox}>
                  <Text style={styles.previewNoteText}>
                    {previewItem.note}
                  </Text>
                </View>
              </View>
            )}

            {previewItem?.photoUrls && previewItem.photoUrls.length > 0 && (
              <View style={styles.previewSection}>
                <Text style={styles.previewSectionTitle}>
                  📸 Photos ({previewItem.photoUrls.length})
                </Text>
                <PhotoGallery
                  photoUrls={previewItem.photoUrls}
                  onAddPhoto={() => {}}
                  onRemovePhoto={() => {}}
                  compact={true}
                />
              </View>
            )}
          </ScrollView>

          <TouchableOpacity
            style={styles.previewEditButton}
            onPress={() => {
              setPreviewVisible(false);
              handleDiscoveryPress(previewItem!);
            }}
          >
            <Text style={styles.previewEditButtonText}>
              View Full Details & Edit
            </Text>
          </TouchableOpacity>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.white,
  },
  header: {
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.gray100,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: theme.typography.fontSizes['2xl'],
    fontWeight: 'bold' as const,
    color: theme.colors.gray900,
  },
  count: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.gray500,
    fontWeight: '500' as const,
  },
  emptyContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
  },
  cardWrapper: {
    marginVertical: theme.spacing.md / 2,
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    backgroundColor: theme.colors.gray50,
    borderBottomLeftRadius: theme.borderRadius.lg,
    borderBottomRightRadius: theme.borderRadius.lg,
    marginBottom: theme.spacing.md,
  },
  noteIndicator: {
    flex: 1,
    paddingLeft: theme.spacing.sm,
  },
  noteIndicatorText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.gray600,
  },
  deleteButton: {
    padding: theme.spacing.sm,
  },
  previewContainer: {
    flex: 1,
    backgroundColor: theme.colors.white,
  },
  previewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.gray200,
  },
  previewTitle: {
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: 'bold' as const,
    color: theme.colors.gray900,
  },
  previewContent: {
    flex: 1,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
  },
  previewSection: {
    marginBottom: theme.spacing.lg,
  },
  previewSectionTitle: {
    fontSize: theme.typography.fontSizes.base,
    fontWeight: '700' as const,
    color: theme.colors.gray900,
    marginBottom: theme.spacing.md,
  },
  previewNoteBox: {
    backgroundColor: theme.colors.gray50,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderLeftWidth: 3,
    borderLeftColor: theme.colors.secondary,
  },
  previewNoteText: {
    fontSize: theme.typography.fontSizes.base,
    color: theme.colors.gray700,
    lineHeight: theme.typography.lineHeights.relaxed,
  },
  previewEditButton: {
    marginHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.md,
    backgroundColor: theme.colors.primary,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
  },
  previewEditButtonText: {
    color: theme.colors.white,
    fontSize: theme.typography.fontSizes.base,
    fontWeight: '600' as const,
  },
});
