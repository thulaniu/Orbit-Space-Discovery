import React, { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Aperture, ArrowRight, Compass, User } from 'react-native-feather';
import { useIsFocused } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../../app/store';
import { addFavorite, removeFavorite } from '../../../app/slices/favoritesSlice';
import { ApodFeaturedCard } from '../../../components/ApodFeaturedCard';
import { DiscoveryCard } from '../../../components/DiscoveryCard';
import { EmptyState, ErrorState, LoadingState } from '../../../components/LoadingState';
import { useGetApodQuery } from '../../../services/api/nasaApi';
import { useGetArticlesQuery } from '../../../services/api/spaceflightNewsApi';
import { theme } from '../../../theme';
import { DiscoveryItem, Favorite } from '../../../types';
import { AppStackParamList, MainTabParamList } from '../../../navigation/types';
import { confirmFavoriteRemoval } from '../../../utils/confirmFavoriteRemoval';

type HomeScreenProps = NativeStackScreenProps<AppStackParamList, 'HomeScreen'>;

export const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.auth.user);
  const favorites = useSelector((state: RootState) => state.favorites.items);
  const isFocused = useIsFocused();
  const [refreshing, setRefreshing] = useState(false);
  const fade = useRef(new Animated.Value(1)).current;

  const apodQuery = useGetApodQuery({});
  const articlesQuery = useGetArticlesQuery({ page: 1, limit: 10 });

  useEffect(() => {
    let active = true;
    let animation: Animated.CompositeAnimation | undefined;
    AccessibilityInfo.isReduceMotionEnabled().then((reduceMotion) => {
      if (active && !reduceMotion) {
        fade.setValue(0);
        animation = Animated.timing(fade, {
          toValue: 1,
          duration: 350,
          useNativeDriver: true,
        });
        animation.start();
      }
    }).catch((error: unknown) => {
      console.warn('Could not check reduced motion setting:', error);
    });
    return () => {
      active = false;
      animation?.stop();
    };
  }, [fade]);

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([apodQuery.refetch(), articlesQuery.refetch()]);
    } finally {
      setRefreshing(false);
    }
  }, [apodQuery, articlesQuery]);

  const isFavorite = (itemId: string) => favorites.some((favorite) => favorite.id === itemId);

  const handleFavoritePress = (item: DiscoveryItem) => {
    const saved = favorites.find((favorite) => favorite.id === item.id);
    if (saved) {
      confirmFavoriteRemoval(saved, () => dispatch(removeFavorite(item.id)));
    } else {
      const favorite: Favorite = { ...item, savedAt: new Date().toISOString() };
      dispatch(addFavorite({ favorite }));
    }
  };

  const handleDiscoveryPress = (item: DiscoveryItem) => {
    navigation.navigate('DetailsScreen', { itemId: item.id, source: item.source });
  };

  const openExplore = () => navigation.getParent<BottomTabNavigationProp<MainTabParamList>>()?.navigate('ExploreStack');
  const openProfile = () => navigation.getParent<BottomTabNavigationProp<MainTabParamList>>()?.navigate('ProfileStack');

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      {isFocused && <StatusBar barStyle="light-content" />}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.colors.highlight}
            colors={[theme.colors.primary]}
          />
        }
      >
        <Animated.View style={{ opacity: fade }}>
          <View style={styles.header}>
            <View style={styles.brand}>
              <View style={styles.brandIcon}>
                <Aperture size={theme.iconSizes.medium} color={theme.colors.highlight} />
              </View>
              <Text style={styles.brandName}>ORBIT</Text>
            </View>
            <TouchableOpacity
              style={styles.profileButton}
              onPress={openProfile}
              accessibilityRole="button"
              accessibilityLabel="Open profile"
            >
              <User size={theme.iconSizes.medium} color={theme.colors.textPrimary} />
            </TouchableOpacity>
          </View>

          <View style={styles.welcome}>
            <Text style={styles.eyebrow}>YOUR UNIVERSE AWAITS</Text>
            <Text style={styles.greeting}>Hello, {user?.firstName || 'Explorer'}!</Text>
            <Text style={styles.subtitle}>Discover something extraordinary today.</Text>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionEyebrow}>A WINDOW TO THE COSMOS</Text>
                <Text style={styles.sectionTitle}>Today's Discovery</Text>
              </View>
            </View>
            {apodQuery.isLoading ? (
              <LoadingState dark message="Loading today's discovery..." />
            ) : apodQuery.error ? (
              <ErrorState dark message="Failed to load today's astronomy picture" onRetry={() => apodQuery.refetch()} />
            ) : apodQuery.data ? (
              <ApodFeaturedCard
                item={apodQuery.data}
                onPress={() => handleDiscoveryPress(apodQuery.data)}
                onFavoritePress={handleFavoritePress}
                isFavorite={isFavorite(apodQuery.data.id)}
              />
            ) : (
              <EmptyState dark title="No discovery available" message="Check back soon for today's astronomy picture." />
            )}
          </View>

          <View style={styles.section}>
            <TouchableOpacity
              style={styles.exploreCard}
              onPress={openExplore}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="Explore space discoveries"
            >
              <View style={styles.exploreIcon}>
                <Compass size={theme.iconSizes.large} color={theme.colors.secondaryLight} />
              </View>
              <View style={styles.exploreCopy}>
                <Text style={styles.exploreTitle}>Explore Space</Text>
                <Text style={styles.exploreSubtitle}>More discoveries are waiting for you.</Text>
              </View>
              <ArrowRight size={theme.iconSizes.medium} color={theme.colors.textPrimary} />
            </TouchableOpacity>
          </View>

          <View style={styles.newsSection}>
            <View style={[styles.sectionHeader, styles.newsHeader]}>
              <View style={styles.newsTitleContainer}>
                <Text style={styles.sectionEyebrow}>BEYOND THE HORIZON</Text>
                <Text style={styles.sectionTitle}>Latest Discoveries</Text>
              </View>
              <TouchableOpacity
                onPress={openExplore}
                style={styles.seeAllButton}
                accessibilityRole="button"
                accessibilityLabel="See all discoveries"
              >
                <Text style={styles.sectionLink}>See all</Text>
                <ArrowRight size={theme.iconSizes.small} color={theme.colors.highlight} />
              </TouchableOpacity>
            </View>
            {articlesQuery.isLoading ? (
              <LoadingState dark message="Loading discoveries..." />
            ) : articlesQuery.error ? (
              <ErrorState dark message="Failed to load space news" onRetry={() => articlesQuery.refetch()} />
            ) : articlesQuery.data && articlesQuery.data.length > 0 ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.newsList}
              >
                {articlesQuery.data.map((article) => (
                  <DiscoveryCard
                    key={article.id}
                    item={article}
                    onPress={() => handleDiscoveryPress(article)}
                    onFavoritePress={handleFavoritePress}
                    isFavorite={isFavorite(article.id)}
                    variant="compact"
                  />
                ))}
              </ScrollView>
            ) : (
              <EmptyState dark title="No discoveries yet" message="Check back soon for the latest space news." />
            )}
          </View>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollContent: {
    paddingBottom: theme.spacing.xl,
  },
  header: {
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  brandIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.borderRadius.lg,
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  brandName: {
    color: theme.colors.textPrimary,
    fontSize: theme.typography.fontSizes.xl,
    fontWeight: '800',
    letterSpacing: 3,
  },
  profileButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.full,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  welcome: {
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.lg,
    paddingBottom: theme.spacing.sm,
  },
  eyebrow: {
    color: theme.colors.highlight,
    fontSize: theme.typography.fontSizes.xs,
    fontWeight: '700',
    letterSpacing: 1.4,
    marginBottom: theme.spacing.sm,
  },
  greeting: {
    ...theme.textStyles.screenTitle,
    fontSize: theme.typography.fontSizes['3xl'],
    lineHeight: 38,
  },
  subtitle: {
    ...theme.textStyles.bodySecondary,
    marginTop: theme.spacing.xs,
  },
  section: {
    marginTop: theme.spacing.lg,
    paddingHorizontal: theme.spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.md,
  },
  sectionEyebrow: {
    color: theme.colors.secondaryLight,
    fontSize: theme.typography.fontSizes.xs,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: theme.spacing.xs,
  },
  sectionTitle: {
    ...theme.textStyles.sectionTitle,
  },
  exploreCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.card,
    borderColor: theme.colors.border,
    borderWidth: 1,
    borderRadius: theme.borderRadius.xl,
    minHeight: 88,
  },
  exploreIcon: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.backgroundSecondary,
    borderRadius: theme.borderRadius.lg,
  },
  exploreCopy: {
    flex: 1,
  },
  exploreTitle: {
    color: theme.colors.textPrimary,
    fontSize: theme.typography.fontSizes.base,
    fontWeight: '700',
  },
  exploreSubtitle: {
    ...theme.textStyles.caption,
    marginTop: theme.spacing.xs,
  },
  newsSection: {
    marginTop: theme.spacing.xl,
  },
  newsHeader: {
    paddingHorizontal: theme.spacing.lg,
  },
  newsTitleContainer: {
    flex: 1,
  },
  seeAllButton: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    paddingLeft: theme.spacing.sm,
  },
  sectionLink: {
    color: theme.colors.highlight,
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: '600',
  },
  newsList: {
    paddingLeft: theme.spacing.lg,
    paddingRight: theme.spacing.sm,
  },
});
