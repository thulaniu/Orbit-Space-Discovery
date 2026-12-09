/**
 * ApodFeaturedCard - Large featured card for displaying APOD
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

interface ApodFeaturedCardProps {
  item: DiscoveryItem;
  onPress: () => void;
  onFavoritePress?: (item: DiscoveryItem) => void;
  isFavorite?: boolean;
  style?: ViewStyle;
}

export const ApodFeaturedCard: React.FC<ApodFeaturedCardProps> = ({
  item,
  onPress,
  onFavoritePress,
  isFavorite = false,
  style,
}) => {
  const handleFavoritePress = (e: any) => {
    e.stopPropagation();
    onFavoritePress?.(item);
  };

  return (
    <TouchableOpacity
      style={[styles.container, style]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      {item.imageUrl ? (
        <Image
          source={{ uri: item.imageUrl }}
          style={styles.image}
        />
      ) : (
        <View style={styles.imagePlaceholder} />
      )}

      <View style={styles.overlay} />

      <View style={styles.content}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>Today's APOD</Text>
        </View>

        <Text style={styles.title} numberOfLines={3}>
          {item.title}
        </Text>

        <Text style={styles.explanation} numberOfLines={4}>
          {item.summary}
        </Text>

        <View style={styles.footer}>
          <View style={styles.creditContainer}>
            {item.credit && (
              <Text style={styles.credit} numberOfLines={1}>
                © {item.credit}
              </Text>
            )}
            <Text style={styles.date}>
              {new Date(item.publishedAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}
            </Text>
          </View>

          {onFavoritePress && (
            <Pressable
              style={styles.favoriteButton}
              onPress={handleFavoritePress}
            >
              <Heart
                size={24}
                color={isFavorite ? theme.colors.error : theme.colors.white}
                fill={isFavorite ? theme.colors.error : 'none'}
              />
            </Pressable>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 350,
    backgroundColor: theme.colors.gray900,
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    marginBottom: theme.spacing.lg,
    ...theme.shadows.lg,
  },
  image: {
    width: '100%',
    height: '100%',
    backgroundColor: theme.colors.gray700,
  },
  imagePlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: theme.colors.gray700,
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  content: {
    ...StyleSheet.absoluteFill,
    padding: theme.spacing.lg,
    justifyContent: 'flex-end',
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: theme.colors.primary,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
    marginBottom: theme.spacing.md,
  },
  badgeText: {
    fontSize: theme.typography.fontSizes.xs,
    fontWeight: '600' as const,
    color: theme.colors.white,
    textTransform: 'uppercase' as const,
  },
  title: {
    fontSize: theme.typography.fontSizes['2xl'],
    fontWeight: 'bold' as const,
    color: theme.colors.white,
    marginBottom: theme.spacing.md,
    lineHeight: theme.typography.lineHeights.snug,
  },
  explanation: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.gray100,
    lineHeight: theme.typography.lineHeights.relaxed,
    marginBottom: theme.spacing.md,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.2)',
  },
  creditContainer: {
    flex: 1,
  },
  credit: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.gray300,
    marginBottom: theme.spacing.xs,
    fontStyle: 'italic' as const,
  },
  date: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.gray300,
  },
  favoriteButton: {
    padding: theme.spacing.sm,
    marginLeft: theme.spacing.md,
  },
});
