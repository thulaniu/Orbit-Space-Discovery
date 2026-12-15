/**
 * Authentication Feature Tests
 * Tests for login/registration validation, DummyJSON API integration, and Keychain storage
 */

import { loginSchema, registerSchema } from '../src/services/api/authValidation';
import { getDummyJSONTestUsers, loginWithDummyJSON, registerWithDummyJSON, validateDummyJSONSession } from '../src/services/api/authApi';
import { keychainService } from '../src/services/storage/keychainService';

// Mock react-native-keychain
jest.mock('react-native-keychain', () => ({
  setGenericPassword: jest.fn(),
  getGenericPassword: jest.fn(),
  resetGenericPassword: jest.fn(),
}));

// Mock native modules
jest.mock('react-native/Libraries/EventEmitter/NativeEventEmitter');

describe('Authentication Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // =====================================================
  // Test Suite 1: Validation Schemas
  // =====================================================

  describe('Login Validation Schema', () => {
    test('should validate correct login credentials', async () => {
      const validData = {
        username: 'testuser',
        password: 'Password123',
      };

      const result = await loginSchema.safeParseAsync(validData);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.username).toBe('testuser');
        expect(result.data.password).toBe('Password123');
      }
    });

    test('should reject empty username', async () => {
      const invalidData = {
        username: '',
        password: 'Password123',
      };

      const result = await loginSchema.safeParseAsync(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues).toBeDefined();
        expect(result.error.issues.length).toBeGreaterThan(0);
        const usernameError = result.error.issues.find(e => e.path[0] === 'username');
        expect(usernameError?.message).toContain('Username is required');
      }
    });

    test('should reject empty password', async () => {
      const invalidData = {
        username: 'testuser',
        password: '',
      };

      const result = await loginSchema.safeParseAsync(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues).toBeDefined();
        expect(result.error.issues.length).toBeGreaterThan(0);
        const passwordError = result.error.issues.find(e => e.path[0] === 'password');
        expect(passwordError?.message).toContain('Password is required');
      }
    });

    test('should reject short password (less than 6 chars)', async () => {
      const invalidData = {
        username: 'testuser',
        password: 'Pass1',
      };

      const result = await loginSchema.safeParseAsync(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues).toBeDefined();
        const passwordError = result.error.issues.find(e => e.path[0] === 'password');
        expect(passwordError?.message).toBeTruthy();
      }
    });
  });

  describe('Registration Validation Schema', () => {
    test('should validate complete registration form', async () => {
      const validData = {
        username: 'newuser',
        email: 'newuser@example.com',
        firstName: 'John',
        lastName: 'Doe',
        password: 'Password123',
        confirmPassword: 'Password123',
      };

      const result = await registerSchema.safeParseAsync(validData);
      expect(result.success).toBe(true);
    });

    test('should reject mismatched passwords', async () => {
      const invalidData = {
        username: 'newuser',
        email: 'newuser@example.com',
        firstName: 'John',
        lastName: 'Doe',
        password: 'Password123',
        confirmPassword: 'Password124', // Different
      };

      const result = await registerSchema.safeParseAsync(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues).toBeDefined();
        expect(result.error.issues.length).toBeGreaterThan(0);
      }
    });

    test('should reject invalid email format', async () => {
      const invalidData = {
        username: 'newuser',
        email: 'invalid-email',
        firstName: 'John',
        lastName: 'Doe',
        password: 'Password123',
        confirmPassword: 'Password123',
      };

      const result = await registerSchema.safeParseAsync(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues).toBeDefined();
        const emailError = result.error.issues.find(e => e.path[0] === 'email');
        expect(emailError?.message).toBeTruthy();
      }
    });

    test('should reject empty firstName', async () => {
      const invalidData = {
        username: 'newuser',
        email: 'newuser@example.com',
        firstName: '',
        lastName: 'Doe',
        password: 'Password123',
        confirmPassword: 'Password123',
      };

      const result = await registerSchema.safeParseAsync(invalidData);
      expect(result.success).toBe(false);
    });
  });

  // =====================================================
  // Test Suite 2: DummyJSON API Integration
  // =====================================================

  describe('DummyJSON API - Login', () => {
    afterEach(() => jest.restoreAllMocks());

    test('returns the access token from a successful DummyJSON login', async () => {
      const body = { id: 1, username: 'testuser', email: 'test@example.com',
        firstName: 'Test', lastName: 'User', accessToken: 'access-token' };
      jest.spyOn(globalThis, 'fetch').mockResolvedValue({
        ok: true, json: async () => body,
      } as Response);
      await expect(loginWithDummyJSON('testuser', 'password')).resolves.toEqual(body);
      expect(globalThis.fetch).toHaveBeenCalledWith(
        'https://dummyjson.com/auth/login',
        expect.objectContaining({ method: 'POST' }),
      );
    });

    describe('DummyJSON session validation', () => {
      afterEach(() => jest.restoreAllMocks());

      test('accepts the matching user and rejects expired or mismatched sessions', async () => {
        const request = jest.spyOn(globalThis, 'fetch');
        request.mockResolvedValueOnce({ ok: true, json: async () => ({ id: 7 }) } as Response);
        await expect(validateDummyJSONSession('test-token', 7)).resolves.toBe(true);
        expect(request).toHaveBeenCalledWith('https://dummyjson.com/auth/me', expect.objectContaining({
          headers: { Authorization: 'Bearer test-token' },
        }));
        request.mockResolvedValueOnce({ ok: false, status: 401 } as Response);
        await expect(validateDummyJSONSession('test-token', 7)).resolves.toBe(false);
        request.mockResolvedValueOnce({ ok: true, json: async () => ({ id: 8 }) } as Response);
        await expect(validateDummyJSONSession('test-token', 7)).resolves.toBe(false);
      });

      test('reports server failure rather than treating it as an expired session', async () => {
        jest.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: false, status: 503 } as Response);
        await expect(validateDummyJSONSession('test-token', 7)).rejects.toThrow('Unable to verify');
      });
    });

    describe('DummyJSON API - Test users', () => {
      afterEach(() => jest.restoreAllMocks());

      test('loads current sample accounts', async () => {
        const users = [{ id: 1, username: 'testuser', password: 'test-password',
          firstName: 'Test', lastName: 'User' }];
        jest.spyOn(globalThis, 'fetch').mockResolvedValue({
          ok: true, json: async () => ({ users }),
        } as Response);
        await expect(getDummyJSONTestUsers()).resolves.toEqual(users);
      });

      test('rejects failed or invalid sample responses', async () => {
        const fetchMock = jest.spyOn(globalThis, 'fetch');
        fetchMock.mockResolvedValueOnce({ ok: false } as Response);
        await expect(getDummyJSONTestUsers()).rejects.toThrow('Unable to load');
        fetchMock.mockResolvedValueOnce({
          ok: true, json: async () => ({ users: [{ id: 1 }] }),
        } as Response);
        await expect(getDummyJSONTestUsers()).rejects.toThrow('Invalid');
      });
    });

    test('should reject login with invalid credentials', async () => {
      jest.spyOn(globalThis, 'fetch').mockResolvedValue({
        ok: false, json: async () => ({ message: 'Invalid credentials' }),
      } as Response);
      await expect(loginWithDummyJSON('invaliduser', 'wrongpassword')).rejects.toThrow('Invalid credentials');
    });

    test('rejects a successful response without an access token', async () => {
      jest.spyOn(globalThis, 'fetch').mockResolvedValue({
        ok: true, json: async () => ({ username: 'testuser' }),
      } as Response);
      await expect(loginWithDummyJSON('testuser', 'password')).rejects.toThrow('access token');
    });
  });

  describe('DummyJSON API - Registration', () => {
    afterEach(() => jest.restoreAllMocks());

    test('should register with valid data', async () => {
      const payload = {
        username: 'testuser123', email: 'testuser@example.com',
        firstName: 'Test', lastName: 'User', password: 'Password123',
      };
      const result = { id: 101, ...payload };
      const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValue({
        ok: true, json: async () => result,
      } as Response);
      await expect(registerWithDummyJSON(payload)).resolves.toEqual(result);
      expect(fetchMock).toHaveBeenCalledWith(
        'https://dummyjson.com/users/add',
        expect.objectContaining({ method: 'POST', body: JSON.stringify(payload) }),
      );
    });

    test('reports an error returned by the registration API', async () => {
      jest.spyOn(globalThis, 'fetch').mockResolvedValue({
        ok: false, json: async () => ({ message: 'Registration rejected' }),
      } as Response);
      await expect(registerWithDummyJSON({
        username: 'testuser', email: 'test@example.com',
        firstName: 'Test', lastName: 'User', password: 'Password123',
      })).rejects.toThrow('Registration rejected');
    });
  });

  // =====================================================
  // Test Suite 3: Keychain Secure Storage
  // =====================================================

  describe('Keychain Storage Service', () => {
    test('should save credentials to Keychain', async () => {
      const mockKeychain = require('react-native-keychain');
      mockKeychain.setGenericPassword.mockResolvedValue(true);

      const credentials = {
        user: {
          id: 1,
          username: 'testuser',
          email: 'test@example.com',
          firstName: 'Test',
          lastName: 'User',
        },
        token: 'mock-jwt-token-12345',
      };

      await keychainService.saveCredentials(credentials);

      // Verify setGenericPassword was called
      expect(mockKeychain.setGenericPassword).toHaveBeenCalled();
      const callArgs = mockKeychain.setGenericPassword.mock.calls[0];

      // Verify the service name is correct
      expect(callArgs[2]).toHaveProperty('service', 'com.orbit.auth');

      // Verify credentials were JSON stringified
      const savedPassword = JSON.parse(callArgs[1]);
      expect(savedPassword).toHaveProperty('user');
      expect(savedPassword).toHaveProperty('token');
      expect(savedPassword.user.username).toBe('testuser');
    });

    test('should retrieve credentials from Keychain', async () => {
      const mockKeychain = require('react-native-keychain');
      const credentials = {
        user: {
          id: 1,
          username: 'testuser',
          email: 'test@example.com',
          firstName: 'Test',
          lastName: 'User',
        },
        token: 'mock-jwt-token-12345',
      };

      mockKeychain.getGenericPassword.mockResolvedValue({
        username: 'com.orbit.auth',
        password: JSON.stringify(credentials),
      });

      const result = await keychainService.getCredentials();

      expect(mockKeychain.getGenericPassword).toHaveBeenCalled();
      expect(result).toEqual(credentials);
      if (result) {
        expect(result.user.username).toBe('testuser');
        expect(result.token).toBe('mock-jwt-token-12345');
      }
    });

    test('should clear credentials from Keychain on logout', async () => {
      const mockKeychain = require('react-native-keychain');
      mockKeychain.resetGenericPassword.mockResolvedValue(true);

      await keychainService.clearCredentials();

      expect(mockKeychain.resetGenericPassword).toHaveBeenCalled();
      const callArgs = mockKeychain.resetGenericPassword.mock.calls[0];
      expect(callArgs[0]).toHaveProperty('service', 'com.orbit.auth');
    });

    test('should return null when retrieving non-existent credentials', async () => {
      const mockKeychain = require('react-native-keychain');
      mockKeychain.getGenericPassword.mockResolvedValue(false);

      const result = await keychainService.getCredentials();

      expect(result).toBeNull();
    });

    test('does not restore a saved session without an access token', async () => {
      const mockKeychain = require('react-native-keychain');
      mockKeychain.getGenericPassword.mockResolvedValue({
        username: 'testuser',
        password: JSON.stringify({ user: { username: 'testuser' } }),
      });
      const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
      await expect(keychainService.getCredentials()).resolves.toBeNull();
      expect(warn).toHaveBeenCalled();
      warn.mockRestore();
    });
  });

  // =====================================================
  // Test Suite 4: Integration Tests
  // =====================================================

  describe('Authentication Flow Integration', () => {
    test('should complete login flow: validate -> call API -> save to Keychain', async () => {
      const mockKeychain = require('react-native-keychain');
      mockKeychain.setGenericPassword.mockResolvedValue(true);

      // Step 1: Validate credentials
      const credentials = {
        username: 'testuser',
        password: 'fixture-password',
      };

      const validationResult = await loginSchema.safeParseAsync(credentials);
      expect(validationResult.success).toBe(true);

      // Step 2: Call login API (this would call DummyJSON in real execution)
      // Step 3: Save to Keychain
      const mockAuthResponse = {
        id: 1,
        username: 'testuser',
        email: 'test@example.org',
        firstName: 'Test',
        lastName: 'User',
        token: 'mock-token-from-dummyjson',
      };

      await keychainService.saveCredentials({
        user: {
          id: mockAuthResponse.id,
          username: mockAuthResponse.username,
          email: mockAuthResponse.email,
          firstName: mockAuthResponse.firstName,
          lastName: mockAuthResponse.lastName,
        },
        token: mockAuthResponse.token,
      });

      expect(mockKeychain.setGenericPassword).toHaveBeenCalled();
    });

    test('should complete logout flow: clear Keychain', async () => {
      const mockKeychain = require('react-native-keychain');
      mockKeychain.resetGenericPassword.mockResolvedValue(true);

      await keychainService.clearCredentials();

      expect(mockKeychain.resetGenericPassword).toHaveBeenCalledWith(
        expect.objectContaining({
          service: 'com.orbit.auth',
        })
      );
    });
  });
});
