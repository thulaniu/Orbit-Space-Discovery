import React, { useCallback, useState } from 'react';
import {
  Alert, FlatList, Image, Modal, RefreshControl, ScrollView, StatusBar,
  StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useIsFocused } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Bookmark, ChevronRight, Edit3, Heart, Image as ImageIcon, X } from 'react-native-feather';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../../app/store';
import { removeFavorite, setFavorites } from '../../../app/slices/favoritesSlice';
import { DiscoveryCard } from '../../../components/DiscoveryCard';
import { PhotoGallery } from '../../../components/PhotoGallery';
import { asyncStorageService } from '../../../services/storage/asyncStorageService';
import { theme } from '../../../theme';
import { Favorite } from '../../../types';
import { AppStackParamList } from '../../../navigation/types';

type FavoritesScreenProps = NativeStackScreenProps<AppStackParamList, 'FavoritesScreen'>;

export const FavoritesScreen: React.FC<FavoritesScreenProps> = ({ navigation }) => {
  const dispatch = useDispatch();
  const favorites = useSelector((state: RootState) => state.favorites.items);
  const isFocused = useIsFocused();
  const [refreshing, setRefreshing] = useState(false);
  const [previewItem, setPreviewItem] = useState<Favorite | null>(null);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const stored = await asyncStorageService.getFavorites();
      dispatch(setFavorites(stored));
    } catch (error) {
      console.error('Failed to load favorites from storage:', error);
      Alert.alert('Could not load favorites', 'Please try again.');
    } finally {
      setRefreshing(false);
    }
  }, [dispatch]);

  const openDetails = (item: Favorite) => {
    navigation.navigate('DetailsScreen', { itemId: item.id, source: item.source });
  };

  const confirmRemoval = (item: Favorite) => {
    Alert.alert(
      'Remove Favorite',
      item.note || item.photoUrls?.length
        ? 'Remove this favorite and its personal note and photos?'
        : 'Are you sure you want to remove this favorite?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Remove', style: 'destructive', onPress: () => dispatch(removeFavorite(item.id)) },
      ],
    );
  };

  const renderItem = ({ item }: { item: Favorite }) => {
    const photos = item.photoUrls || [];
    return (
      <View style={styles.item}>
        <DiscoveryCard
          item={item}
          onPress={() => openDetails(item)}
          onFavoritePress={() => confirmRemoval(item)}
          isFavorite
          formatSummary
          style={styles.discoveryCard}
        />
        {(!!item.note || photos.length > 0) && (
          <TouchableOpacity
            style={styles.personalCard}
            onPress={() => setPreviewItem(item)}
            accessibilityRole="button"
            accessibilityLabel={`View personal notes and photos for ${item.title}`}
          >
            <View style={styles.personalHeader}>
              <View style={styles.personalHeading}>
                <Edit3 size={theme.iconSizes.small} color={theme.colors.secondaryLight} />
                <Text style={styles.personalTitle}>YOUR PERSONAL TOUCH</Text>
              </View>
              <ChevronRight size={theme.iconSizes.medium} color={theme.colors.textSecondary} />
            </View>
            {!!item.note && <Text style={styles.note} numberOfLines={2}>{item.note}</Text>}
            {photos.length > 0 && (
              <View style={styles.photoRow}>
                {photos.slice(0, 3).map((uri) => (
                  <Image key={uri} source={{ uri }} style={styles.thumbnail} accessible={false} />
                ))}
                <Text style={styles.photoCount}>{photos.length} {photos.length === 1 ? 'photo' : 'photos'}</Text>
              </View>
            )}
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      {isFocused && <StatusBar barStyle="light-content" />}
      <FlatList
        data={favorites}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh}
          tintColor={theme.colors.highlight} colors={[theme.colors.primary]} />}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.eyebrow}>YOUR COSMIC COLLECTION</Text>
            <Text style={styles.title}>My Universe</Text>
            <Text style={styles.subtitle}>The discoveries you love, all in one place.</Text>
            {favorites.length > 0 && (
              <View style={styles.countBadge}>
                <Bookmark size={theme.iconSizes.small} color={theme.colors.highlight} />
                <Text style={styles.count}>{favorites.length} saved {favorites.length === 1 ? 'discovery' : 'discoveries'}</Text>
              </View>
            )}
          </View>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <View style={styles.emptyIcon}><Heart size={32} color={theme.colors.secondaryLight} /></View>
            <Text style={styles.emptyTitle}>Your universe awaits</Text>
            <Text style={styles.emptyMessage}>Save discoveries you love and find them here with your notes and photos.</Text>
          </View>
        }
      />
      <Modal visible={previewItem !== null} animationType="slide" onRequestClose={() => setPreviewItem(null)}>
        <SafeAreaView style={styles.modal} edges={['top', 'bottom', 'left', 'right']}>
          <View style={styles.modalHeader}>
            <View style={styles.modalHeading}>
              <Text style={styles.modalEyebrow}>YOUR COLLECTION</Text>
              <Text style={styles.modalTitle}>Personal details</Text>
            </View>
            <TouchableOpacity style={styles.closeButton} onPress={() => setPreviewItem(null)}
              accessibilityRole="button" accessibilityLabel="Close personal details">
              <X size={theme.iconSizes.large} color={theme.colors.textPrimary} />
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={styles.modalContent}>
            <Text style={styles.previewDiscovery}>{previewItem?.title}</Text>
            {!!previewItem?.note && (
              <View style={styles.previewSection}>
                <View style={styles.sectionHeading}>
                  <Edit3 size={theme.iconSizes.medium} color={theme.colors.secondaryLight} />
                  <Text style={styles.sectionTitle}>Personal Note</Text>
                </View>
                <Text style={styles.previewNote}>{previewItem.note}</Text>
              </View>
            )}
            {!!previewItem?.photoUrls?.length && (
              <View style={styles.previewSection}>
                <View style={styles.sectionHeading}>
                  <ImageIcon size={theme.iconSizes.medium} color={theme.colors.highlight} />
                  <Text style={styles.sectionTitle}>Personal Photos</Text>
                </View>
                <PhotoGallery photoUrls={previewItem.photoUrls} compact dark />
              </View>
            )}
          </ScrollView>
          <TouchableOpacity style={styles.detailsButton} onPress={() => {
            if (previewItem) {
              const item = previewItem;
              setPreviewItem(null);
              openDetails(item);
            }
          }} accessibilityRole="button" accessibilityLabel="View full details and edit">
            <Text style={styles.detailsButtonText}>View Full Details &amp; Edit</Text>
          </TouchableOpacity>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  listContent: { flexGrow: 1, paddingHorizontal: theme.spacing.lg, paddingBottom: theme.spacing.xl },
  header: { paddingTop: theme.spacing.lg, paddingBottom: theme.spacing.lg },
  eyebrow: { ...theme.textStyles.caption, color: theme.colors.highlight, fontWeight: '700', letterSpacing: 1.4 },
  title: { ...theme.textStyles.screenTitle, fontSize: theme.typography.fontSizes['3xl'], lineHeight: 40, marginTop: theme.spacing.sm },
  subtitle: { ...theme.textStyles.bodySecondary, marginTop: theme.spacing.xs },
  countBadge: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm, backgroundColor: theme.colors.card, borderRadius: theme.borderRadius.full, borderWidth: 1, borderColor: theme.colors.border, paddingVertical: theme.spacing.sm, paddingHorizontal: theme.spacing.md, marginTop: theme.spacing.lg },
  count: { ...theme.textStyles.caption, color: theme.colors.highlight, fontWeight: '600' },
  item: { marginBottom: theme.spacing.lg },
  discoveryCard: { marginBottom: 0, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.borderRadius.xl },
  personalCard: { marginTop: theme.spacing.sm, backgroundColor: theme.colors.card, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.borderRadius.xl, padding: theme.spacing.md },
  personalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 28 },
  personalHeading: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm, flexShrink: 1 },
  personalTitle: { ...theme.textStyles.caption, color: theme.colors.secondaryLight, fontWeight: '700', letterSpacing: 0.6 },
  note: { ...theme.textStyles.bodySecondary, marginTop: theme.spacing.sm },
  photoRow: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm, marginTop: theme.spacing.md },
  thumbnail: { width: 52, height: 52, borderRadius: theme.borderRadius.md, backgroundColor: theme.colors.backgroundSecondary },
  photoCount: { ...theme.textStyles.caption, marginLeft: theme.spacing.xs, flexShrink: 1 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: theme.spacing.lg, paddingBottom: theme.spacing['2xl'] },
  emptyIcon: { width: 80, height: 80, borderRadius: 40, backgroundColor: theme.colors.card, borderWidth: 1, borderColor: theme.colors.border, alignItems: 'center', justifyContent: 'center', marginBottom: theme.spacing.lg },
  emptyTitle: { ...theme.textStyles.sectionTitle, textAlign: 'center' },
  emptyMessage: { ...theme.textStyles.bodySecondary, textAlign: 'center', marginTop: theme.spacing.sm, lineHeight: theme.typography.lineHeights.relaxed },
  modal: { flex: 1, backgroundColor: theme.colors.background },
  modalHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: theme.spacing.lg, paddingVertical: theme.spacing.md, borderBottomWidth: 1, borderBottomColor: theme.colors.border },
  modalHeading: { flex: 1 },
  modalEyebrow: { ...theme.textStyles.caption, color: theme.colors.highlight, fontWeight: '700', letterSpacing: 1 },
  modalTitle: { ...theme.textStyles.sectionTitle, marginTop: theme.spacing.xs },
  closeButton: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  modalContent: { padding: theme.spacing.lg },
  previewDiscovery: { ...theme.textStyles.body, fontWeight: '600', marginBottom: theme.spacing.lg },
  previewSection: { backgroundColor: theme.colors.card, borderRadius: theme.borderRadius.xl, borderWidth: 1, borderColor: theme.colors.border, padding: theme.spacing.md, marginBottom: theme.spacing.md },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm },
  sectionTitle: { ...theme.textStyles.body, fontWeight: '700' },
  previewNote: { ...theme.textStyles.bodySecondary, marginTop: theme.spacing.md, lineHeight: theme.typography.lineHeights.relaxed },
  detailsButton: { ...theme.componentStyles.button, ...theme.componentStyles.buttonPrimary, marginHorizontal: theme.spacing.lg, marginBottom: theme.spacing.md },
  detailsButtonText: { ...theme.componentStyles.buttonText },
});
