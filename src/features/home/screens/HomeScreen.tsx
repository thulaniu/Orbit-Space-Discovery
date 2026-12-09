/**
 * Home Screen - Main feed of space discoveries
 * Displays NASA APOD and latest spaceflight news
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector, useDispatch } from 'react-redux';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { theme } from '../../../theme';
import { DiscoveryItem, Favorite } from '../../../types';
import { useGetApodQuery } from '../../../services/api/nasaApi';
import { useGetArticlesQuery } from '../../../services/api/spaceflightNewsApi';
import { addFavorite, removeFavorite } from '../../../app/slices/favoritesSlice';
import { LoadingState, ErrorState, EmptyState } from '../../../components/LoadingState';
import { ApodFeaturedCard } from '../../../components/ApodFeaturedCard';
import { DiscoveryCard } from '../../../components/DiscoveryCard';
import { RootState } from '../../../app/store';

type HomeScreenProps = NativeStackScreenProps<any, 'HomeScreen'>;

export const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.auth.user);
  const favorites = useSelector((state: RootState) => state.favorites.items);

  const [refreshing, setRefreshing] = useState(false);

  // Fetch APOD for today
  const apodQuery = useGetApodQuery({});
  
  // Fetch recent articles
  const articlesQuery = useGetArticlesQuery({ page: 1, limit: 10 });

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        apodQuery.refetch?.(),
        articlesQuery.refetch?.(),
      ]);
    } finally {
      setRefreshing(false);
    }
  }, [apodQuery, articlesQuery]);

  const isFavorite = (itemId: string) => {
    return favorites.some((fav) => fav.id === itemId);
  };

  const handleFavoritePress = (item: DiscoveryItem) => {
    if (isFavorite(item.id)) {
      dispatch(removeFavorite(item.id));
    } else {
      const favorite: Favorite = {
        ...item,
        savedAt: new Date().toISOString(),
      };
      dispatch(addFavorite({ favorite }));
    }
  };

  const handleDiscoveryPress = (item: DiscoveryItem) => {
    navigation.navigate('DetailsScreen', {
      itemId: item.id,
      source: item.source,
    });
  };

  if (apodQuery.isLoading && !apodQuery.data) {
    return (
      <SafeAreaView style={styles.container}>
        <LoadingState message="Loading today's discoveries..." />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.colors.primary}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.greeting}>
            Hello, {user?.firstName || 'Explorer'}!
          </Text>
          <Text style={styles.subtitle}>Discover the cosmos today</Text>
        </View>

        {/* APOD Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Today's Discovery</Text>
          </View>

          {apodQuery.isLoading ? (
            <LoadingState message="Loading APOD..." />
          ) : apodQuery.error ? (
            <ErrorState
              message="Failed to load today's astronomy picture"
              onRetry={() => apodQuery.refetch?.()}
            />
          ) : apodQuery.data ? (
            <View style={styles.sectionContent}>
              <ApodFeaturedCard
                item={apodQuery.data}
                onPress={() => handleDiscoveryPress(apodQuery.data)}
                onFavoritePress={handleFavoritePress}
                isFavorite={isFavorite(apodQuery.data.id)}
              />
            </View>
          ) : (
            <EmptyState
              title="No APOD available"
              message="Unable to load today's Astronomy Picture of the Day"
            />
          )}
        </View>

        {/* Latest News Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Latest Space News</Text>
            <TouchableOpacity
              onPress={() =>
                navigation.getParent()?.navigate('ExploreStack')
              }
            >
              <Text style={styles.sectionLink}>See all</Text>
            </TouchableOpacity>
          </View>

          {articlesQuery.isLoading ? (
            <LoadingState message="Loading articles..." />
          ) : articlesQuery.error ? (
            <ErrorState
              message="Failed to load space news"
              onRetry={() => articlesQuery.refetch?.()}
            />
          ) : articlesQuery.data && articlesQuery.data.length > 0 ? (
            <View style={styles.sectionContent}>
              {articlesQuery.data.slice(0, 5).map((article) => (
                <DiscoveryCard
                  key={article.id}
                  item={article}
                  onPress={() => handleDiscoveryPress(article)}
                  onFavoritePress={handleFavoritePress}
                  isFavorite={isFavorite(article.id)}
                  variant="full"
                />
              ))}
            </View>
          ) : (
            <EmptyState
              title="No articles"
              message="Check back soon for the latest space news"
            />
          )}
        </View>

        {/* Footer padding */}
        <View style={{ height: theme.spacing.lg }} />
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
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.gray100,
  },
  greeting: {
    fontSize: theme.typography.fontSizes['2xl'],
    fontWeight: 'bold' as const,
    color: theme.colors.gray900,
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    fontSize: theme.typography.fontSizes.base,
    color: theme.colors.gray500,
  },
  section: {
    marginVertical: theme.spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.md,
  },
  sectionTitle: {
    fontSize: theme.typography.fontSizes.xl,
    fontWeight: '600' as const,
    color: theme.colors.gray900,
  },
  sectionLink: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.primary,
    fontWeight: '500' as const,
  },
  sectionContent: {
    paddingHorizontal: theme.spacing.lg,
  },
});

