/**
 * DiscoveryDetailsScreen - Display full details of a discovery item
 * Receives itemId through navigation params and fetches/selects data
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Linking,
  Share,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Heart, ExternalLink, Share2 } from 'react-native-feather';
import { useDispatch, useSelector } from 'react-redux';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { theme } from '../../../theme';
import { DiscoveryItem, Favorite } from '../../../types';
import { useGetApodQuery } from '../../../services/api/nasaApi';
import { useGetArticlesQuery } from '../../../services/api/spaceflightNewsApi';
import { addFavorite, removeFavorite, updateFavoriteNote, addPhotoToFavorite, removePhotoFromFavorite } from '../../../app/slices/favoritesSlice';
import { LoadingState, ErrorState } from '../../../components/LoadingState';
import { NoteEditor } from '../../../components/NoteEditor';
import { PhotoGallery } from '../../../components/PhotoGallery';
import { PhotoAttachmentButton } from '../../../components/PhotoAttachmentButton';
import { RootState } from '../../../app/store';

type DetailsScreenProps = NativeStackScreenProps<
  any,
  'DetailsScreen'
>;

export const DetailsScreen: React.FC<DetailsScreenProps> = ({
  route,
  navigation,
}) => {
  const dispatch = useDispatch();
  const favorites = useSelector((state: RootState) => state.favorites.items);

  const { itemId, source } = route.params || {};

  const [item, setItem] = useState<DiscoveryItem | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [noteEditorVisible, setNoteEditorVisible] = useState(false);
  const [currentNote, setCurrentNote] = useState<string>('');

  // Fetch data based on source
  const nasaQuery = useGetApodQuery({ date: itemId }, { skip: source !== 'nasa-apod' });
  const newsQuery = useGetArticlesQuery(
    { page: 1, limit: 100 },
    { skip: source !== 'spaceflight-news' }
  );

  useEffect(() => {
    setLoading(false);
    setError(null);

    if (source === 'nasa-apod') {
      if (nasaQuery.isLoading) {
        setLoading(true);
      } else if (nasaQuery.error) {
        setError('Failed to load APOD details');
      } else if (nasaQuery.data) {
        setItem(nasaQuery.data);
      }
    } else if (source === 'spaceflight-news') {
      if (newsQuery.isLoading) {
        setLoading(true);
      } else if (newsQuery.error) {
        setError('Failed to load article details');
      } else if (newsQuery.data) {
        const foundItem = newsQuery.data.find((article: DiscoveryItem) => article.id === itemId);
        if (foundItem) {
          setItem(foundItem);
        } else {
          setError('Article not found');
        }
      }
    }
  }, [source, itemId, nasaQuery, newsQuery]);

  const isFavorite = favorites.some((fav: Favorite) => fav.id === item?.id);
  const favoriteItem = favorites.find((fav: Favorite) => fav.id === item?.id);

  const handleNoteEditPress = () => {
    setCurrentNote(favoriteItem?.note || '');
    setNoteEditorVisible(true);
  };

  const handleNoteSave = (note: string) => {
    if (favoriteItem) {
      dispatch(updateFavoriteNote({ favoriteId: favoriteItem.id, note }));
    }
    setNoteEditorVisible(false);
  };

  const handlePhotoSelected = (photoUri: string) => {
    if (favoriteItem) {
      dispatch(addPhotoToFavorite({ favoriteId: favoriteItem.id, photoUrl: photoUri }));
    }
  };

  const handleRemovePhoto = (photoUrl: string) => {
    if (favoriteItem) {
      dispatch(removePhotoFromFavorite({ favoriteId: favoriteItem.id, photoUrl }));
    }
  };

  const handleFavoriteToggle = () => {
    if (!item) return;

    if (isFavorite) {
      dispatch(removeFavorite(item.id));
    } else {
      const favorite: Favorite = {
        ...item,
        savedAt: new Date().toISOString(),
      };
      dispatch(addFavorite({ favorite }));
    }
  };

  const handleOpenExternalLink = async () => {
    if (!item?.url) return;

    try {
      const canOpen = await Linking.canOpenURL(item.url);
      if (canOpen) {
        await Linking.openURL(item.url);
      }
    } catch (err) {
      console.error('Failed to open URL:', err);
    }
  };

  const handleShare = async () => {
    if (!item) return;

    try {
      await Share.share({
        message: `${item.title}\n\n${item.summary}\n\nShared from Orbit`,
        url: item.url,
        title: item.title,
      });
    } catch (err) {
      console.error('Share failed:', err);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <LoadingState message="Loading discovery details..." />
      </SafeAreaView>
    );
  }

  if (error || !item) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <ArrowLeft size={24} color={theme.colors.gray900} />
          </TouchableOpacity>
        </View>
        <ErrorState
          message={error || 'Discovery not found'}
          onRetry={() => {
            setError(null);
            setLoading(true);
            if (source === 'nasa-apod') {
              nasaQuery.refetch?.();
            } else {
              newsQuery.refetch?.();
            }
          }}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ArrowLeft size={24} color={theme.colors.gray900} />
        </TouchableOpacity>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={handleShare} style={styles.headerButton}>
            <Share2 size={20} color={theme.colors.gray700} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleFavoriteToggle}
            style={styles.headerButton}
          >
            <Heart
              size={20}
              color={isFavorite ? theme.colors.error : theme.colors.gray700}
              fill={isFavorite ? theme.colors.error : 'none'}
            />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {item.imageUrl && (
          <Image
            source={{ uri: item.imageUrl }}
            style={styles.image}
          />
        )}

        <View style={styles.body}>
          <View style={styles.metaRow}>
            <Text style={styles.source}>{item.source}</Text>
            <Text style={styles.date}>
              {new Date(item.publishedAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}
            </Text>
          </View>

          <Text style={styles.title}>{item.title}</Text>

          {item.credit && (
            <Text style={styles.credit}>© {item.credit}</Text>
          )}

          <View style={styles.divider} />

          <Text style={styles.summary}>{item.summary}</Text>

          {item.url && (
            <TouchableOpacity
              style={styles.externalLinkButton}
              onPress={handleOpenExternalLink}
            >
              <ExternalLink size={18} color={theme.colors.white} />
              <Text style={styles.externalLinkText}>Read Original Source</Text>
            </TouchableOpacity>
          )}

          <View style={styles.actionButtonsContainer}>
            <TouchableOpacity
              style={[
                styles.actionButton,
                isFavorite && styles.actionButtonActive,
              ]}
              onPress={handleFavoriteToggle}
            >
              <Heart
                size={20}
                color={isFavorite ? theme.colors.error : theme.colors.primary}
                fill={isFavorite ? theme.colors.error : 'none'}
              />
              <Text
                style={[
                  styles.actionButtonText,
                  isFavorite && styles.actionButtonTextActive,
                ]}
              >
                {isFavorite ? 'Saved' : 'Save'}
              </Text>
            </TouchableOpacity>
          </View>

          {isFavorite && (
            <>
              <View style={styles.notesPhotosSection}>
                <Text style={styles.sectionTitle}>Personal Notes & Photos</Text>

                {/* Note Section */}
                <TouchableOpacity
                  style={styles.noteCard}
                  onPress={handleNoteEditPress}
                >
                  <Text style={styles.noteLabel}>📝 Personal Note</Text>
                  {favoriteItem?.note ? (
                    <Text
                      style={styles.noteContent}
                      numberOfLines={3}
                    >
                      {favoriteItem.note}
                    </Text>
                  ) : (
                    <Text style={styles.noteEmptyText}>
                      Tap to add a personal note
                    </Text>
                  )}
                </TouchableOpacity>

                {/* Photo Gallery */}
                <View style={styles.photoSection}>
                  <PhotoGallery
                    photoUrls={favoriteItem?.photoUrls}
                    onAddPhoto={() => {
                      /* PhotoAttachmentButton will handle selection */
                    }}
                    onRemovePhoto={handleRemovePhoto}
                    compact={false}
                  />
                  <PhotoAttachmentButton
                    onPhotoSelected={handlePhotoSelected}
                    compact={false}
                  />
                </View>
              </View>

              {/* Note Editor Modal */}
              <NoteEditor
                visible={noteEditorVisible}
                initialNote={currentNote}
                onSave={handleNoteSave}
                onCancel={() => setNoteEditorVisible(false)}
              />
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.white,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.gray200,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  headerButton: {
    padding: theme.spacing.sm,
  },
  image: {
    width: '100%',
    height: 300,
    backgroundColor: theme.colors.gray200,
  },
  content: {
    flex: 1,
  },
  body: {
    padding: theme.spacing.lg,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  source: {
    fontSize: theme.typography.fontSizes.xs,
    fontWeight: '600' as const,
    color: theme.colors.primary,
    textTransform: 'uppercase' as const,
  },
  date: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.gray500,
  },
  title: {
    fontSize: theme.typography.fontSizes['2xl'],
    fontWeight: 'bold' as const,
    color: theme.colors.gray900,
    marginBottom: theme.spacing.sm,
    lineHeight: theme.typography.lineHeights.snug,
  },
  credit: {
    fontSize: theme.typography.fontSizes.sm,
    fontStyle: 'italic' as const,
    color: theme.colors.gray600,
    marginBottom: theme.spacing.md,
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.gray200,
    marginVertical: theme.spacing.md,
  },
  summary: {
    fontSize: theme.typography.fontSizes.base,
    color: theme.colors.gray700,
    lineHeight: theme.typography.lineHeights.relaxed,
    marginBottom: theme.spacing.lg,
  },
  externalLinkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.primary,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  externalLinkText: {
    color: theme.colors.white,
    fontWeight: '600' as const,
    fontSize: theme.typography.fontSizes.base,
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: theme.spacing.sm,
    paddingVertical: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.gray300,
    borderRadius: theme.borderRadius.md,
  },
  actionButtonActive: {
    backgroundColor: theme.colors.gray50,
    borderColor: theme.colors.error,
  },
  actionButtonText: {
    fontWeight: '600' as const,
    color: theme.colors.primary,
    fontSize: theme.typography.fontSizes.base,
  },
  actionButtonTextActive: {
    color: theme.colors.error,
  },
  notePreview: {
    backgroundColor: theme.colors.gray50,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderLeftWidth: 3,
    borderLeftColor: theme.colors.secondary,
    marginBottom: theme.spacing.lg,
  },
  notePreviewTitle: {
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: '600' as const,
    color: theme.colors.gray900,
    marginBottom: theme.spacing.xs,
  },
  notePreviewText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.gray600,
    lineHeight: theme.typography.lineHeights.relaxed,
  },
  notesPhotosSection: {
    backgroundColor: theme.colors.gray50,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
  },
  sectionTitle: {
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: '700' as const,
    color: theme.colors.gray900,
    marginBottom: theme.spacing.md,
  },
  noteCard: {
    backgroundColor: theme.colors.white,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.lg,
    borderLeftWidth: 3,
    borderLeftColor: theme.colors.secondary,
  },
  noteLabel: {
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: '600' as const,
    color: theme.colors.gray900,
    marginBottom: theme.spacing.xs,
  },
  noteContent: {
    fontSize: theme.typography.fontSizes.base,
    color: theme.colors.gray700,
    lineHeight: theme.typography.lineHeights.relaxed,
  },
  noteEmptyText: {
    fontSize: theme.typography.fontSizes.base,
    color: theme.colors.gray500,
    fontStyle: 'italic' as const,
  },
  photoSection: {
    gap: theme.spacing.md,
  },
});
