import React, { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  FlatList,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, X } from 'react-native-feather';
import { useIsFocused } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSelector, useDispatch } from 'react-redux';
import { theme } from '../../../theme';
import { DiscoveryItem, Favorite } from '../../../types';
import { ArticleCategory, useGetArticlesQuery } from '../../../services/api/spaceflightNewsApi';
import { addFavorite, removeFavorite } from '../../../app/slices/favoritesSlice';
import { LoadingState, ErrorState, EmptyState } from '../../../components/LoadingState';
import { DiscoveryCard } from '../../../components/DiscoveryCard';
import { RootState } from '../../../app/store';
import { AppStackParamList } from '../../../navigation/types';
import { confirmFavoriteRemoval } from '../../../utils/confirmFavoriteRemoval';

type ExploreScreenProps = NativeStackScreenProps<AppStackParamList, 'ExploreScreen'>;
type Criteria = { search: string; category: ArticleCategory; page: number };
type PageCache = { key: string; pages: Record<number, DiscoveryItem[]> };

const PAGE_SIZE = 20;
const categories: { label: string; value: ArticleCategory }[] = [
  { label: 'All', value: 'all' },
  { label: 'Launches', value: 'launches' },
  { label: 'Events', value: 'events' },
  { label: 'Featured', value: 'featured' },
];

export const ExploreScreen: React.FC<ExploreScreenProps> = ({ navigation }) => {
  const dispatch = useDispatch();
  const favorites = useSelector((state: RootState) => state.favorites.items);
  const isFocused = useIsFocused();
  const [searchQuery, setSearchQuery] = useState('');
  const [criteria, setCriteria] = useState<Criteria>({ search: '', category: 'all', page: 1 });
  const [cache, setCache] = useState<PageCache>({ key: '', pages: {} });
  const [refreshing, setRefreshing] = useState(false);
  const loadingMore = useRef(false);
  const fade = useRef(new Animated.Value(1)).current;
  const filterKey = JSON.stringify([criteria.search, criteria.category]);
  const queryArgs = {
    limit: PAGE_SIZE,
    search: criteria.search || undefined,
    category: criteria.category,
  };
  const firstPageQuery = useGetArticlesQuery({ ...queryArgs, page: 1 });
  const articlesQuery = useGetArticlesQuery({ ...queryArgs, page: criteria.page });

  useEffect(() => {
    const timer = setTimeout(() => {
      setCriteria((current) => current.search === searchQuery
        ? current
        : { ...current, search: searchQuery, page: 1 });
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    let active = true;
    let animation: Animated.CompositeAnimation | undefined;
    AccessibilityInfo.isReduceMotionEnabled().then((reduceMotion) => {
      if (active && !reduceMotion) {
        fade.setValue(0);
        animation = Animated.timing(fade, { toValue: 1, duration: 350, useNativeDriver: true });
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

  useEffect(() => {
    loadingMore.current = false;
  }, [filterKey, criteria.page]);

  useEffect(() => {
    if (!refreshing && articlesQuery.currentData) {
      const pageData = articlesQuery.currentData;
      setCache((previous) => ({
        key: filterKey,
        pages: {
          ...(previous.key === filterKey ? previous.pages : {}),
          [criteria.page]: pageData,
        },
      }));
    }
  }, [articlesQuery.currentData, criteria.page, filterKey, refreshing]);

  const pages = cache.key === filterKey ? cache.pages : {};
  const items = Object.keys(pages)
    .map(Number)
    .filter((page) => page <= criteria.page)
    .sort((a, b) => a - b)
    .flatMap((page) => pages[page])
    .filter((item, index, all) => all.findIndex((entry) => entry.id === item.id) === index);

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    setCriteria((current) => ({ ...current, page: 1 }));
    try {
      const result = await firstPageQuery.refetch();
      if (result.data) {
        const refreshedData = result.data;
        setCache((previous) => previous.key === filterKey
          ? { key: filterKey, pages: { 1: refreshedData } }
          : previous);
      }
    } finally {
      setRefreshing(false);
    }
  }, [filterKey, firstPageQuery]);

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

  const handleLoadMore = () => {
    if (!loadingMore.current && !refreshing && !articlesQuery.isFetching && !articlesQuery.isError
      && articlesQuery.currentData?.length === PAGE_SIZE) {
      loadingMore.current = true;
      setCriteria((current) => ({ ...current, page: current.page + 1 }));
    }
  };

  const renderHeader = () => (
    <Animated.View style={{ opacity: fade }}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>YOUR WINDOW TO THE UNIVERSE</Text>
        <Text style={styles.title}>Explore Space</Text>
        <Text style={styles.subtitle}>Discover the stories shaping our universe.</Text>
        <View style={styles.searchContainer}>
          <Search size={theme.iconSizes.medium} color={theme.colors.textSecondary} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search space news..."
            placeholderTextColor={theme.colors.textSecondary}
            accessibilityLabel="Search articles"
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              onPress={() => setSearchQuery('')}
              style={styles.clearButton}
              accessibilityRole="button"
              accessibilityLabel="Clear search"
            >
              <X size={theme.iconSizes.medium} color={theme.colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
      >
        {categories.map((category) => (
          <TouchableOpacity
            key={category.value}
            style={[styles.chip, criteria.category === category.value && styles.chipSelected]}
            onPress={() => setCriteria((current) => ({
              ...current, category: category.value, page: 1,
            }))}
            accessibilityRole="button"
            accessibilityLabel={`${category.label} category`}
            accessibilityState={{ selected: criteria.category === category.value }}
          >
            <Text style={styles.chipText}>{category.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      {items.length > 0 && (
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionEyebrow}>FROM THE FEED</Text>
          <Text style={styles.sectionTitle}>Featured Discovery</Text>
        </View>
      )}
    </Animated.View>
  );

  const renderItem = ({ item, index }: { item: DiscoveryItem; index: number }) => (
    <View style={styles.cardContainer}>
      {index === 1 && <Text style={styles.latestTitle}>Latest Discoveries</Text>}
      <DiscoveryCard
        item={item}
        onPress={() => handleDiscoveryPress(item)}
        onFavoritePress={handleFavoritePress}
        isFavorite={isFavorite(item.id)}
        variant={index === 0 ? 'featured' : 'full'}
        formatSummary
      />
    </View>
  );

  const renderEmpty = () => {
    if (articlesQuery.isFetching || articlesQuery.isLoading || refreshing) {
      return <LoadingState dark message="Loading discoveries..." />;
    }
    if (articlesQuery.isError) {
      return <ErrorState dark message="Failed to load discoveries" onRetry={() => articlesQuery.refetch()} />;
    }
    return (
      <EmptyState
        dark
        title="No discoveries found"
        message={criteria.search
          ? `No articles match "${criteria.search}" in this category.`
          : 'Try another category or check back later.'}
      />
    );
  };

  const renderFooter = () => {
    if (items.length === 0) return null;
    if (articlesQuery.isError) {
      return <ErrorState dark message="Failed to load discoveries" onRetry={() => articlesQuery.refetch()} />;
    }
    if (articlesQuery.isFetching && !refreshing) {
      return <LoadingState dark message="Loading more..." />;
    }
    return null;
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      {isFocused && <StatusBar barStyle="light-content" />}
      <FlatList
        data={items}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader()}
        ListEmptyComponent={renderEmpty}
        ListFooterComponent={renderFooter}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.3}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.colors.highlight}
            colors={[theme.colors.primary]}
          />
        }
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  listContent: {
    flexGrow: 1,
    paddingBottom: theme.spacing.xl,
  },
  header: {
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.lg,
  },
  eyebrow: {
    color: theme.colors.highlight,
    fontSize: theme.typography.fontSizes.xs,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginBottom: theme.spacing.sm,
  },
  title: {
    ...theme.textStyles.screenTitle,
    fontSize: theme.typography.fontSizes['3xl'],
    lineHeight: 38,
  },
  subtitle: {
    ...theme.textStyles.bodySecondary,
    marginTop: theme.spacing.xs,
    marginBottom: theme.spacing.lg,
  },
  searchContainer: {
    ...theme.componentStyles.searchBar,
    minHeight: 56,
  },
  searchIcon: {
    marginRight: theme.spacing.sm,
  },
  searchInput: {
    ...theme.componentStyles.searchInput,
  },
  clearButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chips: {
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.lg,
    gap: theme.spacing.sm,
  },
  chip: {
    ...theme.componentStyles.chip,
  },
  chipSelected: {
    ...theme.componentStyles.chipSelected,
  },
  chipText: {
    ...theme.componentStyles.chipText,
  },
  sectionHeader: {
    paddingHorizontal: theme.spacing.lg,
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
  latestTitle: {
    ...theme.textStyles.sectionTitle,
    marginTop: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  cardContainer: {
    paddingHorizontal: theme.spacing.lg,
  },
});
