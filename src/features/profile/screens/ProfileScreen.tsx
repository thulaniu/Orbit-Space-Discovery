/**
 * Profile Screen - User account and settings
 * Implements logout functionality for Milestone 2
 * Full account settings will be implemented in Milestone 8
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { logout } from '../../../app/slices/authSlice';
import { keychainService } from '../../../services/storage/keychainService';
import { theme } from '../../../theme';

export const ProfileScreen = () => {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);

  const handleLogout = () => {
    Alert.alert(
      'Confirm Logout',
      'Are you sure you want to sign out?',
      [
        {
          text: 'Cancel',
          onPress: () => {},
          style: 'cancel',
        },
        {
          text: 'Logout',
          onPress: async () => {
            setIsLoggingOut(true);
            try {
              // Clear secure storage
              await keychainService.clearCredentials();
              // Clear Redux state
              dispatch(logout());
              // Navigation handled by RootNavigator
            } catch (error) {
              console.error('[ProfileScreen] Logout error:', error);
              Alert.alert('Error', 'Failed to logout. Please try again.');
              setIsLoggingOut(false);
            }
          },
          style: 'destructive',
        },
      ]
    );
  };

  if (isLoggingOut) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={[styles.content, styles.centerContent]}>
          <ActivityIndicator
            size="large"
            color={theme.colors.primary}
            style={styles.spinner}
          />
          <Text style={styles.signingOutText}>Signing out...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Profile</Text>
      </View>
      <View style={styles.content}>
        {user && (
          <>
            {/* User Info Card */}
            <View style={styles.userCard}>
              <View style={styles.avatarContainer}>
                <Text style={styles.avatar}>
                  {user.firstName[0]}
                  {user.lastName[0]}
                </Text>
              </View>
              <View style={styles.userInfo}>
                <Text style={styles.userName}>
                  {user.firstName} {user.lastName}
                </Text>
                <Text style={styles.userEmail}>{user.email}</Text>
                <Text style={styles.userUsername}>@{user.username}</Text>
              </View>
            </View>

            {/* Account Info */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Account</Text>
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>User ID</Text>
                <Text style={styles.infoValue}>{user.id}</Text>
              </View>
            </View>

            {/* Logout Button */}
            <TouchableOpacity
              style={styles.logoutButton}
              onPress={handleLogout}
              disabled={isLoggingOut}
            >
              <Text style={styles.logoutButtonText}>Sign Out</Text>
            </TouchableOpacity>

            {/* Info */}
            <View style={styles.infoContainer}>
              <Text style={styles.infoText}>
                Your authentication token is securely stored in Android Keystore.
              </Text>
            </View>
          </>
        )}

        {!user && (
          <View style={styles.placeholder}>
            <Text style={styles.placeholderText}>Not Signed In</Text>
            <Text style={styles.placeholderSubtext}>
              Please log in to view your profile
            </Text>
          </View>
        )}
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
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  spinner: {
    marginBottom: theme.spacing.md,
  },
  signingOutText: {
    fontSize: theme.typography.fontSizes.base,
    color: theme.colors.gray600,
  },
  userCard: {
    backgroundColor: theme.colors.gray50,
    padding: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
    borderWidth: 1,
    borderColor: theme.colors.gray200,
  },
  avatarContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.lg,
  },
  avatar: {
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: 'bold' as const,
    color: theme.colors.white,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: theme.typography.fontSizes.base,
    fontWeight: '600' as const,
    color: theme.colors.gray900,
    marginBottom: theme.spacing.xs,
  },
  userEmail: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.gray600,
    marginBottom: theme.spacing.xs,
  },
  userUsername: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.gray500,
  },
  section: {
    marginBottom: theme.spacing.xl,
  },
  sectionTitle: {
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: '600' as const,
    color: theme.colors.gray700,
    marginBottom: theme.spacing.md,
  },
  infoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.gray200,
  },
  infoLabel: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.gray600,
  },
  infoValue: {
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: '500' as const,
    color: theme.colors.gray900,
    fontFamily: 'monospace',
  },
  logoutButton: {
    backgroundColor: theme.colors.error,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    marginBottom: theme.spacing.lg,
  },
  logoutButtonText: {
    color: theme.colors.white,
    fontSize: theme.typography.fontSizes.base,
    fontWeight: '600' as const,
  },
  infoContainer: {
    backgroundColor: theme.colors.gray50,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
  },
  infoText: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.gray600,
  },
  placeholder: {
    backgroundColor: theme.colors.gray100,
    padding: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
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
