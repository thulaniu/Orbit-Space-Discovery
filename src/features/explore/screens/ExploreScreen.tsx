/**
 * Explore Screen - Browse and search space discoveries
 * Searchable articles and APOD with pagination
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, X } from 'react-native-feather';
import { useSelector, useDispatch } from 'react-redux';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { theme } from '../../../theme';
import { DiscoveryItem, Favorite } from '../../../types';
import { useGetArticlesQuery } from '../../../services/api/spaceflightNewsApi';
import { addFavorite, removeFavorite } from '../../../app/slices/favoritesSlice';
import { LoadingState, ErrorState, EmptyState } from '../../../components/LoadingState';
import { DiscoveryCard } from '../../../components/DiscoveryCard';
import { RootState } from '../../../app/store';

type ExploreScreenProps = NativeStackScreenProps<any, 'ExploreScreen'>;

export const ExploreScreen: React.FC<ExploreScreenProps> = ({ navigation }) => {
  const dispatch = useDispatch();
  const favorites = useSelector((state: RootState) => state.favorites.items);

  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [refreshing, setRefreshing] = useState(false);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
      setCurrentPage(1);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch articles with search
  const articlesQuery = useGetArticlesQuery({
    page: currentPage,
    limit: 20,
    search: debouncedQuery || undefined,
  });

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    setCurrentPage(1);
    try {
      await articlesQuery.refetch?.();
    } finally {
      setRefreshing(false);
    }
  }, [articlesQuery]);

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

  const handleClearSearch = () => {
    setSearchQuery('');
  };

  const handleLoadMore = () => {
    if (!articlesQuery.isLoading && articlesQuery.data && articlesQuery.data.length > 0) {
      setCurrentPage((prev) => prev + 1);
    }
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <Text style={styles.title}>Explore</Text>
      <View style={styles.searchContainer}>
        <Search size={18} color={theme.colors.gray500} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search articles..."
          placeholderTextColor={theme.colors.gray400}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={handleClearSearch} style={styles.clearButton}>
            <X size={18} color={theme.colors.gray500} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  const renderItem = ({ item }: { item: DiscoveryItem }) => (
    <View style={styles.cardContainer}>
      <DiscoveryCard
        item={item}
        onPress={() => handleDiscoveryPress(item)}
        onFavoritePress={handleFavoritePress}
        isFavorite={isFavorite(item.id)}
        variant="full"
      />
    </View>
  );

  const renderEmpty = () => {
    if (articlesQuery.isLoading) {
      return <LoadingState message="Loading discoveries..." />;
    }

    if (articlesQuery.error) {
      return (
        <ErrorState
          message="Failed to load discoveries"
          onRetry={() => articlesQuery.refetch?.()}
        />
      );
    }

    if (debouncedQuery) {
      return (
        <EmptyState
          title="No results found"
          message={`No articles match "${debouncedQuery}"`}
        />
      );
    }

    return (
      <EmptyState
        title="Start exploring"
        message="Search for space news and discoveries"
      />
    );
  };

  const renderFooter = () => {
    if (!articlesQuery.isLoading) {
      return null;
    }
    const data = articlesQuery.data || [];
    if (data.length === 0) {
      return null;
    }
    return <LoadingState message="Loading more..." />;
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <FlatList
        data={articlesQuery.data || []}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        ListFooterComponent={renderFooter}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.3}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.colors.primary}
          />
        }
        scrollEnabled={articlesQuery.data && articlesQuery.data.length > 0}
        showsVerticalScrollIndicator={false}
      />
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
  },
  title: {
    fontSize: theme.typography.fontSizes['2xl'],
    fontWeight: 'bold' as const,
    color: theme.colors.gray900,
    marginBottom: theme.spacing.md,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.gray50,
    borderRadius: theme.borderRadius.lg,
    paddingHorizontal: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.gray200,
  },
  searchIcon: {
    marginRight: theme.spacing.sm,
  },
  searchInput: {
    flex: 1,
    paddingVertical: theme.spacing.md,
    fontSize: theme.typography.fontSizes.base,
    color: theme.colors.gray900,
  },
  clearButton: {
    padding: theme.spacing.sm,
  },
  cardContainer: {
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md / 2,
  },
});
