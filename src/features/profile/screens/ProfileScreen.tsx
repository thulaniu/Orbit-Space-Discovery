import React, { useState } from 'react';
import {
  ActivityIndicator, Alert, Linking, ScrollView, StatusBar, StyleSheet,
  Text, TouchableOpacity, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useIsFocused } from '@react-navigation/native';
import { ChevronRight, LogOut, Mail, Settings, Shield, User } from 'react-native-feather';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { logout } from '../../../app/slices/authSlice';
import { keychainService } from '../../../services/storage/keychainService';
import { theme } from '../../../theme';

export const ProfileScreen = () => {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const isFocused = useIsFocused();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = () => {
    Alert.alert('Confirm Logout', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          setIsLoggingOut(true);
          try {
            await keychainService.clearCredentials();
            dispatch(logout());
          } catch (error) {
            console.error('[ProfileScreen] Logout error:', error);
            Alert.alert('Error', 'Failed to logout. Please try again.');
            setIsLoggingOut(false);
          }
        },
      },
    ]);
  };

  const openAppSettings = async () => {
    try {
      await Linking.openSettings();
    } catch (error) {
      console.error('[ProfileScreen] Could not open device settings:', error);
      Alert.alert('Could not open settings', 'Please open the app settings on your device.');
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      {isFocused && <StatusBar barStyle="light-content" />}
      {isLoggingOut ? (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={styles.loadingText}>Signing out...</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <Text style={styles.eyebrow}>YOUR SPACE</Text>
            <Text style={styles.title}>Profile</Text>
            <Text style={styles.subtitle}>Your account and Orbit experience.</Text>
          </View>

          {user ? (
            <>
              <View style={styles.profileCard}>
                <View style={styles.avatar}>
                  <Text style={styles.initials}>{`${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase() || '?'}</Text>
                </View>
                <View style={styles.userInfo}>
                  <Text style={styles.userName}>{[user.firstName, user.lastName].filter(Boolean).join(' ') || user.username}</Text>
                  {!!user.email && <Text style={styles.userEmail}>{user.email}</Text>}
                  {!!user.username && <Text style={styles.username}>@{user.username}</Text>}
                </View>
              </View>

              <Text style={styles.sectionTitle}>Account information</Text>
              <View style={styles.sectionCard}>
                <View style={styles.row}>
                  <View style={styles.iconBox}><User size={theme.iconSizes.medium} color={theme.colors.secondaryLight} /></View>
                  <View style={styles.rowContent}>
                    <Text style={styles.rowLabel}>User ID</Text>
                    <Text style={styles.rowValue}>{user.id}</Text>
                  </View>
                </View>
                {!!user.email && <View style={[styles.row, styles.divider]}>
                  <View style={styles.iconBox}><Mail size={theme.iconSizes.medium} color={theme.colors.highlight} /></View>
                  <View style={styles.rowContent}>
                    <Text style={styles.rowLabel}>Email address</Text>
                    <Text style={styles.rowValue}>{user.email}</Text>
                  </View>
                </View>}
              </View>

              <Text style={styles.sectionTitle}>Application preferences</Text>
              <View style={styles.sectionCard}>
                <TouchableOpacity style={styles.row} onPress={openAppSettings}
                  accessibilityRole="button" accessibilityLabel="Open device app settings">
                  <View style={styles.iconBox}><Settings size={theme.iconSizes.medium} color={theme.colors.highlight} /></View>
                  <View style={styles.rowContent}>
                    <Text style={styles.rowValue}>Device app settings</Text>
                    <Text style={styles.rowLabel}>Manage permissions on your device</Text>
                  </View>
                  <ChevronRight size={theme.iconSizes.medium} color={theme.colors.textSecondary} />
                </TouchableOpacity>
              </View>

              <View style={styles.securityNote}>
                <Shield size={theme.iconSizes.medium} color={theme.colors.secondaryLight} />
                <Text style={styles.securityText}>Your authentication credentials are stored securely on this device.</Text>
              </View>

              <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}
                accessibilityRole="button" accessibilityLabel="Sign out">
                <LogOut size={theme.iconSizes.medium} color={theme.colors.textPrimary} />
                <Text style={styles.logoutText}>Sign Out</Text>
              </TouchableOpacity>
            </>
          ) : (
            <View style={styles.placeholder}>
              <User size={32} color={theme.colors.secondaryLight} />
              <Text style={styles.placeholderTitle}>Not Signed In</Text>
              <Text style={styles.subtitle}>Please log in to view your profile.</Text>
            </View>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  content: { flexGrow: 1, paddingHorizontal: theme.spacing.lg, paddingBottom: theme.spacing.xl },
  header: { paddingTop: theme.spacing.lg, paddingBottom: theme.spacing.lg },
  eyebrow: { ...theme.textStyles.caption, color: theme.colors.highlight, fontWeight: '700', letterSpacing: 1.4 },
  title: { ...theme.textStyles.screenTitle, fontSize: theme.typography.fontSizes['3xl'], lineHeight: 40, marginTop: theme.spacing.sm },
  subtitle: { ...theme.textStyles.bodySecondary, marginTop: theme.spacing.xs },
  profileCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.colors.card, borderRadius: theme.borderRadius['2xl'], borderWidth: 1, borderColor: theme.colors.border, padding: theme.spacing.lg },
  avatar: { width: 68, height: 68, borderRadius: 34, backgroundColor: theme.colors.primary, justifyContent: 'center', alignItems: 'center', marginRight: theme.spacing.md },
  initials: { color: theme.colors.textPrimary, fontSize: theme.typography.fontSizes.xl, fontWeight: '700' },
  userInfo: { flex: 1 },
  userName: { ...theme.textStyles.sectionTitle },
  userEmail: { ...theme.textStyles.bodySecondary, marginTop: theme.spacing.xs },
  username: { ...theme.textStyles.caption, color: theme.colors.highlight, marginTop: theme.spacing.xs },
  sectionTitle: { ...theme.textStyles.body, fontWeight: '700', marginTop: theme.spacing.xl, marginBottom: theme.spacing.md },
  sectionCard: { backgroundColor: theme.colors.card, borderRadius: theme.borderRadius.xl, borderWidth: 1, borderColor: theme.colors.border, paddingHorizontal: theme.spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 72, paddingVertical: theme.spacing.md },
  divider: { borderTopWidth: 1, borderTopColor: theme.colors.border },
  iconBox: { width: 44, height: 44, borderRadius: theme.borderRadius.lg, backgroundColor: theme.colors.backgroundSecondary, alignItems: 'center', justifyContent: 'center', marginRight: theme.spacing.md },
  rowContent: { flex: 1 },
  rowLabel: { ...theme.textStyles.caption },
  rowValue: { ...theme.textStyles.bodySecondary, color: theme.colors.textPrimary, fontWeight: '600', marginTop: theme.spacing.xs },
  securityNote: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md, marginVertical: theme.spacing.lg },
  securityText: { ...theme.textStyles.caption, flex: 1 },
  logoutButton: { ...theme.componentStyles.button, flexDirection: 'row', gap: theme.spacing.sm, backgroundColor: theme.colors.error },
  logoutText: { ...theme.componentStyles.buttonText },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { ...theme.textStyles.bodySecondary, marginTop: theme.spacing.md },
  placeholder: { alignItems: 'center', justifyContent: 'center', padding: theme.spacing.xl, backgroundColor: theme.colors.card, borderRadius: theme.borderRadius.xl },
  placeholderTitle: { ...theme.textStyles.sectionTitle, marginTop: theme.spacing.md },
});
