/**
 * Loading and Error state components
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  ViewStyle,
} from 'react-native';
import { AlertCircle } from 'react-native-feather';
import { theme } from '../theme';

interface LoadingStateProps {
  style?: ViewStyle;
  message?: string;
  dark?: boolean;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  style,
  message = 'Loading...',
  dark = false,
}) => {
  return (
    <View style={[styles.container, style]}>
      <ActivityIndicator size="large" color={theme.colors.primary} />
      <Text style={[styles.message, dark && styles.darkMessage]}>{message}</Text>
    </View>
  );
};

interface EmptyStateProps {
  title: string;
  message: string;
  style?: ViewStyle;
  dark?: boolean;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  message,
  style,
  dark = false,
}) => {
  return (
    <View style={[styles.container, style]}>
      <Text style={[styles.emptyTitle, dark && styles.darkTitle]}>{title}</Text>
      <Text style={[styles.emptyMessage, dark && styles.darkMessage]}>{message}</Text>
    </View>
  );
};

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  style?: ViewStyle;
  dark?: boolean;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Something went wrong',
  message,
  onRetry,
  style,
  dark = false,
}) => {
  return (
    <View style={[styles.container, style]}>
      <AlertCircle size={theme.iconSizes.display} color={theme.colors.error} />
      <Text style={styles.errorTitle}>{title}</Text>
      <Text style={[styles.errorMessage, dark && styles.darkMessage]}>{message}</Text>
      {onRetry && (
        <TouchableOpacity
          style={styles.retryButton}
          onPress={onRetry}
          accessibilityRole="button"
          accessibilityLabel="Try again"
        >
          <Text style={styles.retryButtonText}>Try Again</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.lg,
  },
  message: {
    marginTop: theme.spacing.md,
    fontSize: theme.typography.fontSizes.base,
    color: theme.colors.gray600,
  },
  emptyTitle: {
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: '600' as const,
    color: theme.colors.gray700,
    marginBottom: theme.spacing.sm,
    textAlign: 'center',
  },
  emptyMessage: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.gray500,
    textAlign: 'center',
    lineHeight: theme.typography.lineHeights.relaxed,
  },
  errorTitle: {
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: '600' as const,
    color: theme.colors.error,
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.sm,
    textAlign: 'center',
  },
  errorMessage: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.gray600,
    textAlign: 'center',
    lineHeight: theme.typography.lineHeights.relaxed,
    marginBottom: theme.spacing.md,
  },
  retryButton: {
    ...theme.componentStyles.button,
    ...theme.componentStyles.buttonPrimary,
    marginTop: theme.spacing.md,
  },
  retryButtonText: {
    ...theme.componentStyles.buttonText,
  },
  darkTitle: {
    color: theme.colors.textPrimary,
  },
  darkMessage: {
    color: theme.colors.textSecondary,
  },
});
