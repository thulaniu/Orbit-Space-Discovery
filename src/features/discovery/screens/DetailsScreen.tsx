import React, { useState } from 'react';
import {
  Alert,
  Image,
  Linking,
  ScrollView,
  Share,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Edit3, ExternalLink, Heart, Image as ImageIcon, Share2 } from 'react-native-feather';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useDispatch, useSelector } from 'react-redux';
import { theme } from '../../../theme';
import { Favorite } from '../../../types';
import { useGetApodQuery } from '../../../services/api/nasaApi';
import { useGetArticleQuery } from '../../../services/api/spaceflightNewsApi';
import { addFavorite, removeFavorite, updateFavoriteNote, addPhotoToFavorite, removePhotoFromFavorite } from '../../../app/slices/favoritesSlice';
import { LoadingState, ErrorState } from '../../../components/LoadingState';
import { MAX_NOTE_LENGTH, NoteEditor } from '../../../components/NoteEditor';
import { PhotoGallery } from '../../../components/PhotoGallery';
import { PhotoAttachmentButton } from '../../../components/PhotoAttachmentButton';
import { RootState } from '../../../app/store';
import { htmlToText } from '../../../utils/htmlText';
import { AppStackParamList, MainTabParamList } from '../../../navigation/types';
import { confirmFavoriteRemoval } from '../../../utils/confirmFavoriteRemoval';
import { setContext } from '../../../app/slices/chatSlice';

type DetailsScreenProps = NativeStackScreenProps<AppStackParamList, 'DetailsScreen'>;

export const DetailsScreen: React.FC<DetailsScreenProps> = ({ route, navigation }) => {
  const dispatch = useDispatch();
  const favorites = useSelector((state: RootState) => state.favorites.items);
  const { itemId, source } = route.params || {};
  const [noteEditorVisible, setNoteEditorVisible] = useState(false);
  const [currentNote, setCurrentNote] = useState('');
  const nasaQuery = useGetApodQuery({ date: itemId }, { skip: source !== 'nasa-apod' || !itemId });
  const newsQuery = useGetArticleQuery(itemId || '', { skip: source !== 'spaceflight-news' || !itemId });
  const query = source === 'nasa-apod' ? nasaQuery : newsQuery;
  const validRoute = Boolean(itemId && (source === 'nasa-apod' || source === 'spaceflight-news'));
  const item = validRoute ? query.currentData : undefined;
  const favoriteItem = favorites.find((favorite) => favorite.id === item?.id);
  const isFavorite = Boolean(favoriteItem);

  const handleFavoriteToggle = () => {
    if (!item) return;
    if (favoriteItem) {
      confirmFavoriteRemoval(favoriteItem, () => dispatch(removeFavorite(item.id)));
    } else {
      const favorite: Favorite = { ...item, savedAt: new Date().toISOString() };
      dispatch(addFavorite({ favorite }));
    }
  };

  const handleOpenExternalLink = async () => {
    if (!item?.url) return;
    try {
      if (await Linking.canOpenURL(item.url)) {
        await Linking.openURL(item.url);
      } else {
        Alert.alert('Unable to open link', 'No app is available to open this article.');
      }
    } catch (error) {
      console.error('Failed to open URL:', error);
      Alert.alert('Unable to open link', 'Please try again.');
    }
  };

  const handleShare = async () => {
    if (!item) return;
    try {
      await Share.share({
        message: `${item.title}\n\n${htmlToText(item.summary)}\n\nShared from Orbit`,
        url: item.url,
        title: item.title,
      });
    } catch (error) {
      console.error('Share failed:', error);
      Alert.alert('Unable to share', 'Please try again.');
    }
  };

  const backButton = (
    <TouchableOpacity
      style={styles.iconButton}
      onPress={() => navigation.goBack()}
      accessibilityRole="button"
      accessibilityLabel="Go back"
    >
      <ArrowLeft size={theme.iconSizes.large} color={theme.colors.textPrimary} />
    </TouchableOpacity>
  );

  if (!item) {
    const loading = validRoute && (query.isLoading || query.isFetching);
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />
        <View style={styles.stateHeader}>{backButton}</View>
        {loading ? (
          <LoadingState dark message="Loading discovery details..." />
        ) : (
          <ErrorState
            dark
            message={validRoute ? 'Failed to load discovery details' : 'Discovery not found'}
            onRetry={validRoute ? () => query.refetch() : undefined}
          />
        )}
      </SafeAreaView>
    );
  }

  const description = htmlToText(item.summary);
  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="light-content" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.hero}>
          {item.imageUrl && <Image source={{ uri: item.imageUrl }} style={styles.heroImage} accessible={false} />}
          <View style={styles.heroShade} pointerEvents="none" />
          <View style={styles.heroHeader}>
            {backButton}
            <View style={styles.headerActions}>
              <TouchableOpacity style={styles.iconButton} onPress={handleShare} accessibilityRole="button" accessibilityLabel="Share discovery">
                <Share2 size={theme.iconSizes.medium} color={theme.colors.textPrimary} />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.iconButton}
                onPress={handleFavoriteToggle}
                accessibilityRole="button"
                accessibilityLabel={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                accessibilityState={{ selected: isFavorite }}
              >
                <Heart size={theme.iconSizes.medium} color={isFavorite ? theme.colors.error : theme.colors.textPrimary} fill={isFavorite ? theme.colors.error : 'none'} />
              </TouchableOpacity>
            </View>
          </View>
          <Text style={styles.heroLabel}>{source === 'nasa-apod' ? 'NASA ASTRONOMY PICTURE' : 'SPACEFLIGHT NEWS'}</Text>
        </View>

        <View style={styles.body}>
          <View style={styles.metaRow}>
            <View style={styles.category}><Text style={styles.categoryText}>{source === 'nasa-apod' ? 'Astronomy' : 'Space News'}</Text></View>
            <Text style={styles.date}>{new Date(item.publishedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</Text>
          </View>
          <Text style={styles.title}>{item.title}</Text>
          {item.credit && <Text style={styles.credit}>Image credit: {item.credit}</Text>}

          <View style={styles.divider} />
          <Text style={styles.sectionTitle}>About this discovery</Text>
          <Text style={styles.description}>{description || 'No description available.'}</Text>
          <Text style={styles.source}>Source: {source === 'nasa-apod' ? 'NASA APOD' : 'Spaceflight News'}</Text>
          {item.url && (
            <TouchableOpacity style={styles.externalButton} onPress={handleOpenExternalLink} accessibilityRole="button">
              <ExternalLink size={theme.iconSizes.medium} color={theme.colors.textPrimary} />
              <Text style={styles.externalButtonText}>Read Original Source</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={styles.externalButton}
            accessibilityRole="button"
            accessibilityLabel="Ask Orbit AI about this"
            onPress={() => {
              const parent = navigation.getParent<BottomTabNavigationProp<MainTabParamList>>();
              if (!parent) {
                Alert.alert('Unable to open Orbit AI', 'Please open the Chat tab and try again.');
                return;
              }
              dispatch(setContext({
                title: item.title,
                summary: description,
                source: item.source,
                publishedAt: item.publishedAt,
                url: item.url,
              }));
              parent.navigate('ChatStack');
            }}
          >
            <Text style={styles.externalButtonText}>Ask Orbit AI about this</Text>
          </TouchableOpacity>

          <View style={styles.personalCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionHeading}>
                <Edit3 size={theme.iconSizes.medium} color={theme.colors.secondaryLight} />
                <Text style={styles.sectionTitle}>Personal Notes</Text>
              </View>
              {isFavorite && (
                <TouchableOpacity
                  onPress={() => { setCurrentNote(favoriteItem?.note || ''); setNoteEditorVisible(true); }}
                  style={styles.editButton}
                  accessibilityRole="button"
                  accessibilityLabel="Edit note"
                >
                  <Text style={styles.editText}>Edit Note</Text>
                </TouchableOpacity>
              )}
            </View>
            <Text style={styles.personalText}>
              {favoriteItem?.note || (isFavorite ? 'No note yet. Add your thoughts about this discovery.' : 'Save this discovery to add a personal note.')}
            </Text>
            {isFavorite && <Text style={styles.counter}>{favoriteItem?.note?.length || 0}/{MAX_NOTE_LENGTH}</Text>}
          </View>

          <View style={styles.personalCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionHeading}>
                <ImageIcon size={theme.iconSizes.medium} color={theme.colors.highlight} />
                <Text style={styles.sectionTitle}>Personal Photos</Text>
              </View>
              {isFavorite && <Text style={styles.photoCount}>{favoriteItem?.photoUrls?.length || 0}</Text>}
            </View>
            {isFavorite ? (
              <>
                <PhotoGallery
                  dark
                  photoUrls={favoriteItem?.photoUrls}
                  onRemovePhoto={(photoUrl) => dispatch(removePhotoFromFavorite({ favoriteId: item.id, photoUrl }))}
                />
                <PhotoAttachmentButton
                  dark
                  onPhotoSelected={(photoUrl) => dispatch(addPhotoToFavorite({ favoriteId: item.id, photoUrl }))}
                />
              </>
            ) : (
              <Text style={styles.personalText}>Save this discovery to attach personal photos.</Text>
            )}
          </View>
        </View>
      </ScrollView>
      <NoteEditor
        dark
        visible={noteEditorVisible}
        initialNote={currentNote}
        favoriteTitle={item.title}
        onSave={(note) => {
          if (favoriteItem) dispatch(updateFavoriteNote({ favoriteId: favoriteItem.id, note }));
          setNoteEditorVisible(false);
        }}
        onCancel={() => setNoteEditorVisible(false)}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  scrollContent: { paddingBottom: theme.spacing['2xl'] },
  stateHeader: { padding: theme.spacing.md },
  hero: { height: 330, backgroundColor: theme.colors.backgroundSecondary, overflow: 'hidden' },
  heroImage: { width: '100%', height: '100%' },
  heroShade: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0, 0, 0, 0.25)' },
  heroHeader: { position: 'absolute', top: theme.spacing.md, left: theme.spacing.md, right: theme.spacing.md, flexDirection: 'row', justifyContent: 'space-between' },
  headerActions: { flexDirection: 'row', gap: theme.spacing.sm },
  iconButton: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: theme.borderRadius.full, backgroundColor: 'rgba(8, 13, 27, 0.82)' },
  heroLabel: { position: 'absolute', bottom: theme.spacing.md, left: theme.spacing.lg, color: theme.colors.white, fontSize: theme.typography.fontSizes.xs, fontWeight: '700', letterSpacing: 1, backgroundColor: 'rgba(8, 13, 27, 0.85)', paddingHorizontal: theme.spacing.sm, paddingVertical: theme.spacing.xs, borderRadius: theme.borderRadius.sm },
  body: { paddingHorizontal: theme.spacing.lg, paddingTop: theme.spacing.lg },
  metaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: theme.spacing.md },
  category: { borderRadius: theme.borderRadius.full, backgroundColor: theme.colors.card, borderWidth: 1, borderColor: theme.colors.border, paddingVertical: theme.spacing.xs, paddingHorizontal: theme.spacing.md },
  categoryText: { color: theme.colors.secondaryLight, fontSize: theme.typography.fontSizes.xs, fontWeight: '700' },
  date: { ...theme.textStyles.caption },
  title: { ...theme.textStyles.screenTitle, fontSize: theme.typography.fontSizes['3xl'], lineHeight: 38 },
  credit: { ...theme.textStyles.caption, marginTop: theme.spacing.sm },
  divider: { height: 1, backgroundColor: theme.colors.border, marginVertical: theme.spacing.lg },
  sectionTitle: { ...theme.textStyles.sectionTitle },
  description: { ...theme.textStyles.body, color: theme.colors.textSecondary, marginTop: theme.spacing.md },
  source: { ...theme.textStyles.caption, color: theme.colors.highlight, marginTop: theme.spacing.lg },
  externalButton: { ...theme.componentStyles.button, ...theme.componentStyles.buttonPrimary, flexDirection: 'row', gap: theme.spacing.sm, marginTop: theme.spacing.md },
  externalButtonText: { ...theme.componentStyles.buttonText },
  personalCard: { ...theme.componentStyles.card, padding: theme.spacing.md, marginTop: theme.spacing.lg, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.borderRadius.xl },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: theme.spacing.md },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm, flexShrink: 1 },
  editButton: { minHeight: 44, justifyContent: 'center', paddingLeft: theme.spacing.sm },
  editText: { color: theme.colors.highlight, fontWeight: '600', fontSize: theme.typography.fontSizes.sm },
  personalText: { ...theme.textStyles.bodySecondary, lineHeight: theme.typography.lineHeights.relaxed },
  counter: { ...theme.textStyles.caption, textAlign: 'right', marginTop: theme.spacing.sm },
  photoCount: { ...theme.textStyles.caption, color: theme.colors.highlight },
});
