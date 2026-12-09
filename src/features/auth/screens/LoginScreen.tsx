/**
 * Login Screen - Authentication entry point
 * Placeholder - to be implemented in Milestone 2
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../../../theme';

export const LoginScreen = () => {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Orbit</Text>
        <Text style={styles.subtitle}>Space & Science Discovery</Text>
        <View style={styles.placeholder}>
          <Text style={styles.placeholderText}>Login Screen (Milestone 2)</Text>
          <Text style={styles.placeholderSubtext}>
            Implements DummyJSON authentication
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
  content: {
    flex: 1,
    padding: theme.spacing.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: theme.typography.fontSizes['4xl'],
    fontWeight: 'bold' as const,
    color: theme.colors.primary,
    marginBottom: theme.spacing.sm,
  },
  subtitle: {
    fontSize: theme.typography.fontSizes.lg,
    color: theme.colors.gray600,
    marginBottom: theme.spacing.xl,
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
