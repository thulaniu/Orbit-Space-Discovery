/**
 * DiscoveryCard - Reusable card for displaying discovery items
 * Supports both APOD and Spaceflight News articles
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ViewStyle,
  Pressable,
  GestureResponderEvent,
} from 'react-native';
import { Heart } from 'react-native-feather';
import { theme } from '../theme';
import { DiscoveryItem } from '../types';
import { htmlToText } from '../utils/htmlText';

interface DiscoveryCardProps {
  item: DiscoveryItem;
  onPress: () => void;
  onFavoritePress?: (item: DiscoveryItem) => void;
  isFavorite?: boolean;
  style?: ViewStyle;
  variant?: 'compact' | 'full' | 'featured';
  formatSummary?: boolean;
}

export const DiscoveryCard: React.FC<DiscoveryCardProps> = ({
  item,
  onPress,
  onFavoritePress,
  isFavorite = false,
  style,
  variant = 'full',
  formatSummary = false,
}) => {
  const handleFavoritePress = (e: GestureResponderEvent) => {
    e.stopPropagation();
    onFavoritePress?.(item);
  };

  if (variant === 'compact') {
    return (
      <View style={[styles.compactContainer, style]}>
        <TouchableOpacity
          style={styles.compactTouchable}
          onPress={onPress}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel={`View details for ${item.title}`}
        >
          {item.imageUrl && (
            <Image
              source={{ uri: item.imageUrl }}
              style={styles.compactImage}
              accessible={false}
            />
          )}
          <View style={styles.compactOverlay} />
          <View style={styles.compactContent}>
            <View style={styles.compactTextPanel}>
              <Text style={styles.sourceTag}>{item.source === 'nasa-apod' ? 'NASA APOD' : 'Space news'}</Text>
              <Text style={styles.compactTitle} numberOfLines={3}>
                {item.title}
              </Text>
              <Text style={styles.compactDate}>
                {new Date(item.publishedAt).toLocaleDateString()}
              </Text>
            </View>
          </View>
        </TouchableOpacity>
        {onFavoritePress && (
          <Pressable
            style={styles.compactFavoriteButton}
            onPress={handleFavoritePress}
            accessibilityRole="button"
            accessibilityLabel={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            accessibilityState={{ selected: isFavorite }}
            hitSlop={8}
          >
            <Heart
              size={theme.iconSizes.medium}
              color={isFavorite ? theme.colors.error : theme.colors.textPrimary}
              fill={isFavorite ? theme.colors.error : 'none'}
            />
          </Pressable>
        )}
      </View>
    );
  }

  return (
    <View style={[styles.container, variant === 'featured' && styles.featuredContainer, style]}>
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel={`View details for ${item.title}`}
      >
        {item.imageUrl && (
          <Image
            source={{ uri: item.imageUrl }}
            style={[styles.image, variant === 'featured' && styles.featuredImage]}
            accessible={false}
          />
        )}
        {variant === 'featured' && item.imageUrl && (
          <View style={styles.featuredBadge}>
            <Text style={styles.featuredBadgeText}>TOP STORY</Text>
          </View>
        )}
        <View style={styles.content}>
          <View style={[styles.headerRow, onFavoritePress && styles.headerWithFavorite]}>
            <Text style={styles.title} numberOfLines={2}>
              {item.title}
            </Text>
          </View>

          <Text style={styles.summary} numberOfLines={3}>
            {formatSummary ? htmlToText(item.summary) : item.summary}
          </Text>

          <View style={styles.footer}>
            <Text style={styles.date}>
              {new Date(item.publishedAt).toLocaleDateString()}
            </Text>
            <Text style={styles.source}>{item.source}</Text>
          </View>
        </View>
      </TouchableOpacity>
      {onFavoritePress && (
        <Pressable
          style={[
            styles.favoriteButton,
            item.imageUrl && styles.favoriteBelowImage,
            item.imageUrl && variant === 'featured' && styles.favoriteBelowFeaturedImage,
          ]}
          onPress={handleFavoritePress}
          accessibilityRole="button"
          accessibilityLabel={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          accessibilityState={{ selected: isFavorite }}
        >
          <Heart
            size={theme.iconSizes.medium}
            color={isFavorite ? theme.colors.error : theme.colors.textSecondary}
            fill={isFavorite ? theme.colors.error : 'none'}
          />
        </Pressable>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  // Full variant
  container: {
    ...theme.componentStyles.card,
    marginBottom: theme.spacing.md,
  },
  image: {
    width: '100%',
    height: 200,
    backgroundColor: theme.colors.backgroundSecondary,
  },
  featuredContainer: {
    borderRadius: theme.borderRadius['2xl'],
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  featuredImage: {
    height: 240,
  },
  featuredBadge: {
    position: 'absolute',
    top: theme.spacing.md,
    left: theme.spacing.md,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
    backgroundColor: theme.colors.primary,
  },
  featuredBadgeText: {
    color: theme.colors.textPrimary,
    fontSize: theme.typography.fontSizes.xs,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  content: {
    padding: theme.spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.sm,
  },
  headerWithFavorite: {
    paddingRight: 44,
  },
  title: {
    flex: 1,
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: 'bold' as const,
    color: theme.colors.textPrimary,
    marginRight: theme.spacing.sm,
  },
  favoriteButton: {
    position: 'absolute',
    right: theme.spacing.sm,
    marginTop: theme.spacing.sm,
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  favoriteBelowImage: {
    top: 200,
  },
  favoriteBelowFeaturedImage: {
    top: 240,
  },
  summary: {
    ...theme.textStyles.bodySecondary,
    marginBottom: theme.spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  date: {
    ...theme.textStyles.caption,
  },
  source: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.highlight,
    fontWeight: '600' as const,
    textTransform: 'uppercase' as const,
  },

  // Compact variant
  compactContainer: {
    ...theme.componentStyles.card,
    width: 220,
    height: 260,
    borderRadius: theme.borderRadius.xl,
    marginRight: theme.spacing.md,
  },
  compactTouchable: {
    flex: 1,
  },
  compactImage: {
    width: '100%',
    height: '100%',
    backgroundColor: theme.colors.backgroundSecondary,
  },
  compactOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  compactContent: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'flex-end',
  },
  compactTextPanel: {
    backgroundColor: 'rgba(8, 13, 27, 0.92)',
    padding: theme.spacing.md,
  },
  compactTitle: {
    fontSize: theme.typography.fontSizes.base,
    fontWeight: '600' as const,
    color: theme.colors.white,
    lineHeight: theme.typography.lineHeights.normal,
    marginBottom: theme.spacing.sm,
  },
  sourceTag: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.highlight,
    fontWeight: '500' as const,
    textTransform: 'uppercase' as const,
    marginBottom: theme.spacing.sm,
  },
  compactDate: {
    ...theme.textStyles.caption,
    color: theme.colors.gray100,
  },
  compactFavoriteButton: {
    position: 'absolute' as const,
    top: theme.spacing.md,
    right: theme.spacing.md,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.borderRadius.full,
  },
});
