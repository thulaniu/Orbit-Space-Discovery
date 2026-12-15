/**
 * ApodFeaturedCard - Large featured card for displaying APOD
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ViewStyle,
  Pressable,
  GestureResponderEvent,
} from 'react-native';
import { ArrowRight, Heart } from 'react-native-feather';
import { theme } from '../theme';
import { DiscoveryItem } from '../types';
import { htmlToText } from '../utils/htmlText';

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
  const handleFavoritePress = (e: GestureResponderEvent) => {
    e.stopPropagation();
    onFavoritePress?.(item);
  };

  return (
    <View style={[styles.container, style]}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`View details for ${item.title}`}
        style={({ pressed }) => [styles.pressable, pressed && styles.pressed]}
      >
        {item.imageUrl && (
          <Image
            source={{ uri: item.imageUrl }}
            style={styles.image}
            accessible={false}
          />
        )}

        <View style={styles.overlay} pointerEvents="none" />

        <View style={styles.content}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Today's APOD</Text>
          </View>

          <Text style={styles.title} numberOfLines={3}>
            {item.title}
          </Text>

          <Text style={styles.explanation} numberOfLines={4}>
            {htmlToText(item.summary)}
          </Text>

          <View style={styles.footer}>
            <View style={styles.creditContainer}>
              {item.credit && (
                <Text style={styles.credit} numberOfLines={1}>
                  © {htmlToText(item.credit)}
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
          </View>
          <View style={styles.detailsAction}>
            <Text style={styles.detailsText}>View details</Text>
            <ArrowRight size={theme.iconSizes.small} color={theme.colors.textPrimary} />
          </View>
        </View>
      </Pressable>
      {onFavoritePress && (
        <Pressable
          style={styles.favoriteButton}
          onPress={handleFavoritePress}
          accessibilityRole="button"
          accessibilityLabel={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          accessibilityState={{ selected: isFavorite }}
          hitSlop={8}
        >
          <Heart
            size={theme.iconSizes.large}
            color={isFavorite ? theme.colors.error : theme.colors.white}
            fill={isFavorite ? theme.colors.error : 'none'}
          />
        </Pressable>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...theme.componentStyles.card,
    borderRadius: theme.borderRadius.xl,
    ...theme.shadows.lg,
  },
  pressable: {
    minHeight: 400,
    justifyContent: 'flex-end',
  },
  pressed: {
    opacity: 0.88,
  },
  image: {
    ...StyleSheet.absoluteFill,
    backgroundColor: theme.colors.backgroundSecondary,
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  content: {
    padding: theme.spacing.lg,
    paddingTop: 140,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: theme.colors.primary,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
    marginBottom: theme.spacing.sm,
  },
  badgeText: {
    fontSize: theme.typography.fontSizes.xs,
    fontWeight: '600' as const,
    color: theme.colors.white,
    textTransform: 'uppercase' as const,
  },
  title: {
    ...theme.textStyles.screenTitle,
    marginBottom: theme.spacing.md,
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
    position: 'absolute',
    top: theme.spacing.md,
    right: theme.spacing.md,
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(8, 13, 27, 0.75)',
    borderRadius: theme.borderRadius.full,
  },
  detailsAction: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.md,
    backgroundColor: theme.colors.primary,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
  },
  detailsText: {
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: '700',
    color: theme.colors.textPrimary,
  },
});
