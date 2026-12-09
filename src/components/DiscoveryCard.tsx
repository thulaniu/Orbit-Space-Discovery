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
} from 'react-native';
import { Heart } from 'react-native-feather';
import { theme } from '../theme';
import { DiscoveryItem } from '../types';

interface DiscoveryCardProps {
  item: DiscoveryItem;
  onPress: () => void;
  onFavoritePress?: (item: DiscoveryItem) => void;
  isFavorite?: boolean;
  style?: ViewStyle;
  variant?: 'compact' | 'full';
}

export const DiscoveryCard: React.FC<DiscoveryCardProps> = ({
  item,
  onPress,
  onFavoritePress,
  isFavorite = false,
  style,
  variant = 'full',
}) => {
  const handleFavoritePress = (e: any) => {
    e.stopPropagation();
    onFavoritePress?.(item);
  };

  if (variant === 'compact') {
    return (
      <TouchableOpacity
        style={[styles.compactContainer, style]}
        onPress={onPress}
        activeOpacity={0.7}
      >
        {item.imageUrl && (
          <Image
            source={{ uri: item.imageUrl }}
            style={styles.compactImage}
          />
        )}
        <View style={styles.compactOverlay} />
        <View style={styles.compactContent}>
          <Text style={styles.compactTitle} numberOfLines={2}>
            {item.title}
          </Text>
          <Text style={styles.sourceTag}>{item.source}</Text>
        </View>
        {onFavoritePress && (
          <Pressable
            style={styles.compactFavoriteButton}
            onPress={handleFavoritePress}
          >
            <Heart
              size={18}
              color={isFavorite ? theme.colors.error : theme.colors.gray300}
              fill={isFavorite ? theme.colors.error : 'none'}
            />
          </Pressable>
        )}
      </TouchableOpacity>
    );
  }

  // Full variant (default)
  return (
    <TouchableOpacity
      style={[styles.container, style]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {item.imageUrl && (
        <Image
          source={{ uri: item.imageUrl }}
          style={styles.image}
        />
      )}
      <View style={styles.content}>
        <View style={styles.headerRow}>
          <Text style={styles.title} numberOfLines={2}>
            {item.title}
          </Text>
          {onFavoritePress && (
            <Pressable
              style={styles.favoriteButton}
              onPress={handleFavoritePress}
            >
              <Heart
                size={20}
                color={isFavorite ? theme.colors.error : theme.colors.gray400}
                fill={isFavorite ? theme.colors.error : 'none'}
              />
            </Pressable>
          )}
        </View>

        <Text style={styles.summary} numberOfLines={3}>
          {item.summary}
        </Text>

        <View style={styles.footer}>
          <Text style={styles.date}>
            {new Date(item.publishedAt).toLocaleDateString()}
          </Text>
          <Text style={styles.source}>{item.source}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  // Full variant
  container: {
    backgroundColor: theme.colors.gray100,
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    marginBottom: theme.spacing.md,
    ...theme.shadows.md,
  },
  image: {
    width: '100%',
    height: 200,
    backgroundColor: theme.colors.gray300,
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
  title: {
    flex: 1,
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: 'bold' as const,
    color: theme.colors.gray900,
    marginRight: theme.spacing.sm,
  },
  favoriteButton: {
    padding: theme.spacing.xs,
  },
  summary: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.gray600,
    lineHeight: theme.typography.lineHeights.snug,
    marginBottom: theme.spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: theme.colors.gray200,
  },
  date: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.gray500,
  },
  source: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.primary,
    fontWeight: '600' as const,
    textTransform: 'uppercase' as const,
  },

  // Compact variant
  compactContainer: {
    width: 180,
    height: 220,
    backgroundColor: theme.colors.gray100,
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    marginRight: theme.spacing.md,
    ...theme.shadows.md,
  },
  compactImage: {
    width: '100%',
    height: '100%',
    backgroundColor: theme.colors.gray300,
  },
  compactOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  compactContent: {
    ...StyleSheet.absoluteFill,
    padding: theme.spacing.md,
    justifyContent: 'flex-end',
  },
  compactTitle: {
    fontSize: theme.typography.fontSizes.base,
    fontWeight: '600' as const,
    color: theme.colors.white,
    marginBottom: theme.spacing.xs,
  },
  sourceTag: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.gray100,
    fontWeight: '500' as const,
    textTransform: 'uppercase' as const,
  },
  compactFavoriteButton: {
    position: 'absolute' as const,
    top: theme.spacing.md,
    right: theme.spacing.md,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: theme.spacing.xs,
    borderRadius: 50,
  },
});
