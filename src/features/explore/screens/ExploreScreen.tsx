/**
 * Explore Screen - Browse all space discoveries
 * Placeholder - to be implemented in Milestone 4
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../../../theme';

export const ExploreScreen = () => {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Explore</Text>
      </View>
      <View style={styles.content}>
        <View style={styles.placeholder}>
          <Text style={styles.placeholderText}>Explore Screen (Milestone 4)</Text>
          <Text style={styles.placeholderSubtext}>
            Browse all discoveries with filters
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.white,
  },
  header: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.gray200,
  },
  title: {
    fontSize: theme.typography.fontSizes['2xl'],
    fontWeight: 'bold' as const,
    color: theme.colors.gray900,
  },
  content: {
    flex: 1,
    padding: theme.spacing.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholder: {
    backgroundColor: theme.colors.gray100,
    padding: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: theme.typography.fontSizes.base,
    color: theme.colors.gray700,
    marginBottom: theme.spacing.sm,
  },
  placeholderSubtext: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.gray500,
  },
});
