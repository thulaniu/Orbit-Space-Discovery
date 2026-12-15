/**
 * Login Screen
 * Handles user authentication with DummyJSON API
 * Uses react-hook-form for form management and Keychain for secure storage
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAppDispatch } from '../../../app/hooks';
import { loginRequest, loginSuccess, loginFailure } from '../../../app/slices/authSlice';
import { keychainService } from '../../../services/storage/keychainService';
import { DummyJSONTestUser, getDummyJSONTestUsers, loginWithDummyJSON } from '../../../services/api/authApi';
import { loginSchema, LoginFormData } from '../../../services/api/authValidation';
import { theme } from '../../../theme';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export const LoginScreen: React.FC<Props> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const [showTestUsers, setShowTestUsers] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [testUsers, setTestUsers] = useState<DummyJSONTestUser[]>([]);
  const [loadingTestUsers, setLoadingTestUsers] = useState(false);
  const [testUsersError, setTestUsersError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    dispatch(loginRequest());

    try {
      // Call DummyJSON auth API
      const response = await loginWithDummyJSON(data.username, data.password);

      // Prepare user object for Redux
      const user = {
        id: response.id,
        username: response.username,
        email: response.email,
        firstName: response.firstName,
        lastName: response.lastName,
      };

      await keychainService.saveCredentials({ user, token: response.accessToken });
      dispatch(loginSuccess({ user, token: response.accessToken }));

      // Clear form
      reset();

      // Navigate to app (handled by RootNavigator)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Login failed';
      dispatch(loginFailure(message));
      Alert.alert('Login Error', message);
      setIsLoading(false);
    }
  };

  const handleTestUserPress = (username: string, password: string) => {
    reset({ username, password });
  };

  const loadTestUsers = async () => {
    setLoadingTestUsers(true);
    setTestUsersError(null);
    try {
      setTestUsers(await getDummyJSONTestUsers());
    } catch (error) {
      setTestUsersError(error instanceof Error ? error.message : 'Unable to load DummyJSON test users');
    } finally {
      setLoadingTestUsers(false);
    }
  };

  const toggleTestUsers = () => {
    const show = !showTestUsers;
    setShowTestUsers(show);
    if (show && testUsers.length === 0 && !loadingTestUsers) {
      loadTestUsers();
    }
  };

  const handleLoginPress = () => {
    // Use handleSubmit to validate before calling onSubmit
    handleSubmit(onSubmit)();
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.appName}>Orbit</Text>
            <Text style={styles.appTagline}>Discover Beyond Our World</Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            {/* Username Field */}
            <View style={styles.fieldContainer}>
              <Text style={styles.label}>Username</Text>
              <Controller
                control={control}
                name="username"
                render={({ field: { value, onChange } }) => (
                  <TextInput
                    style={[
                      styles.input,
                      errors.username && styles.inputError,
                    ]}
                    placeholder="Enter your username"
                    placeholderTextColor={theme.colors.gray400}
                    value={value}
                    onChangeText={onChange}
                    editable={!isLoading}
                  />
                )}
              />
              {errors.username && (
                <Text style={styles.errorText}>{errors.username.message}</Text>
              )}
            </View>

            {/* Password Field */}
            <View style={styles.fieldContainer}>
              <Text style={styles.label}>Password</Text>
              <Controller
                control={control}
                name="password"
                render={({ field: { value, onChange } }) => (
                  <TextInput
                    style={[
                      styles.input,
                      errors.password && styles.inputError,
                    ]}
                    placeholder="Enter your password"
                    placeholderTextColor={theme.colors.gray400}
                    value={value}
                    onChangeText={onChange}
                    secureTextEntry
                    editable={!isLoading}
                  />
                )}
              />
              {errors.password && (
                <Text style={styles.errorText}>{errors.password.message}</Text>
              )}
            </View>

            {/* Login Button */}
            <TouchableOpacity
              style={[
                styles.loginButton,
                isLoading && styles.buttonDisabled,
              ]}
              onPress={handleLoginPress}
              disabled={isLoading}
              accessibilityRole="button"
              accessibilityLabel="Sign in"
            >
              {isLoading ? (
                <ActivityIndicator color={theme.colors.white} />
              ) : (
                <Text style={styles.loginButtonText}>Sign In</Text>
              )}
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.registerLink}
            onPress={() => navigation.navigate('Register')}
            accessibilityRole="button"
            accessibilityLabel="Create an account"
          >
            <Text style={styles.registerLinkText}>New to Orbit? Create an account</Text>
          </TouchableOpacity>

          {/* Test Users Section */}
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>Development</Text>
            <View style={styles.dividerLine} />
          </View>

          <TouchableOpacity
            style={styles.testUsersToggle}
            onPress={toggleTestUsers}
            accessibilityRole="button"
            accessibilityLabel={showTestUsers ? 'Hide test users' : 'Show test users'}
            accessibilityState={{ expanded: showTestUsers }}
          >
            <Text style={styles.testUsersToggleText}>
              {showTestUsers ? 'Hide' : 'Show'} Test Users
            </Text>
          </TouchableOpacity>

          {showTestUsers && (
            <View style={styles.testUsersContainer}>
              <Text style={styles.testUsersTitle}>DummyJSON Test Users</Text>
              {loadingTestUsers && <ActivityIndicator accessibilityLabel="Loading test users" />}
              {testUsersError && (
                <View>
                  <Text style={styles.errorText}>{testUsersError}</Text>
                  <TouchableOpacity onPress={loadTestUsers} accessibilityRole="button" accessibilityLabel="Retry loading test users">
                    <Text style={styles.registerLinkText}>Retry</Text>
                  </TouchableOpacity>
                </View>
              )}
              <View style={styles.testUsersList}>
                {testUsers.map(user => (
                  <TouchableOpacity
                    key={user.id}
                    style={styles.testUserButton}
                    onPress={() => handleTestUserPress(user.username, user.password)}
                    accessibilityRole="button"
                    accessibilityLabel={`Use test account ${user.username}`}
                  >
                    <Text style={styles.testUserName}>{user.firstName} {user.lastName}</Text>
                    <Text style={styles.testUserCredentials}>{user.username}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* Info */}
          <View style={styles.infoContainer}>
            <Text style={styles.infoText}>
              Sign in with any DummyJSON test user account
            </Text>
            <Text style={styles.infoSubtext}>
              Your token is securely stored in Android Keystore
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.white,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: theme.spacing.md,
    justifyContent: 'flex-start',
  },
  header: {
    alignItems: 'center',
    marginBottom: theme.spacing['2xl'],
    marginTop: theme.spacing.xl,
  },
  appName: {
    fontSize: theme.typography.fontSizes['4xl'],
    fontWeight: 'bold' as const,
    color: theme.colors.primary,
    marginBottom: theme.spacing.sm,
  },
  appTagline: {
    fontSize: theme.typography.fontSizes.base,
    color: theme.colors.gray600,
  },
  form: {
    marginBottom: theme.spacing['2xl'],
  },
  fieldContainer: {
    marginBottom: theme.spacing.lg,
  },
  label: {
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: '600' as const,
    color: theme.colors.gray700,
    marginBottom: theme.spacing.sm,
  },
  input: {
    borderWidth: 1,
    borderColor: theme.colors.gray300,
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    fontSize: theme.typography.fontSizes.base,
    color: theme.colors.black,
    backgroundColor: theme.colors.gray50,
  },
  inputError: {
    borderColor: theme.colors.error,
    backgroundColor: '#FEF2F2',
  },
  errorText: {
    color: theme.colors.error,
    fontSize: theme.typography.fontSizes.sm,
    marginTop: theme.spacing.sm,
  },
  loginButton: {
    backgroundColor: theme.colors.primary,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  loginButtonText: {
    color: theme.colors.white,
    fontSize: theme.typography.fontSizes.base,
    fontWeight: '600' as const,
  },
  registerLink: {
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  registerLinkText: {
    color: theme.colors.primary,
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: '600',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: theme.spacing.lg,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: theme.colors.gray300,
  },
  dividerText: {
    marginHorizontal: theme.spacing.md,
    color: theme.colors.gray500,
    fontSize: theme.typography.fontSizes.sm,
  },
  testUsersToggle: {
    padding: theme.spacing.md,
    backgroundColor: theme.colors.gray100,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
  },
  testUsersToggleText: {
    color: theme.colors.gray700,
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: '500' as const,
  },
  testUsersContainer: {
    marginTop: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
  },
  testUsersTitle: {
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: '600' as const,
    color: theme.colors.gray700,
    marginBottom: theme.spacing.md,
  },
  testUsersList: {
    gap: theme.spacing.md,
  },
  testUserButton: {
    backgroundColor: theme.colors.gray100,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderLeftWidth: 3,
    borderLeftColor: theme.colors.secondary,
  },
  testUserName: {
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: '500' as const,
    color: theme.colors.gray800,
    marginBottom: theme.spacing.xs,
  },
  testUserCredentials: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.gray500,
    fontFamily: 'monospace',
  },
  infoContainer: {
    backgroundColor: theme.colors.gray50,
    padding: theme.spacing.lg,
    borderRadius: theme.borderRadius.md,
    marginTop: theme.spacing.lg,
  },
  infoText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.gray700,
    marginBottom: theme.spacing.sm,
  },
  infoSubtext: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.gray500,
  },
});

