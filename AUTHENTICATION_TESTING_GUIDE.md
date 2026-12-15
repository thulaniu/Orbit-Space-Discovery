Historical demo credentials below are placeholders; use current DummyJSON sample accounts.

# Authentication Testing Guide - Milestone 2

This guide explains how to test the Orbit authentication feature on Android emulator and in development.

## Table of Contents

1. [Quick Start](#quick-start)
2. [Jest Unit Tests](#jest-unit-tests)
3. [Manual Android Testing](#manual-android-testing)
4. [Test Accounts](#test-accounts)
5. [Troubleshooting](#troubleshooting)

---

## Quick Start

### Prerequisites

- Android emulator running (API level 28+)
- Node.js 18+ and npm 9+
- Project dependencies installed: `npm install`

### Run Tests Locally

```bash
# Run all authentication tests
npm test -- __tests__/auth.test.ts

# Run tests in watch mode
npm test -- __tests__/auth.test.ts --watch

# Run tests with coverage
npm test -- __tests__/auth.test.ts --coverage
```

**Expected Output:**
```
PASS __tests__/auth.test.ts
  Authentication Tests
    Login Validation Schema
      ✓ should validate correct login credentials
      ✓ should reject empty username
      ✓ should reject empty password
      ✓ should reject short password (less than 6 chars)
    Registration Validation Schema
      ✓ should validate complete registration form
      ✓ should reject mismatched passwords
      ✓ should reject invalid email format
      ✓ should reject empty firstName
    DummyJSON API - Login
      ✓ should login successfully with valid test user credentials
      ✓ should reject login with invalid credentials
    DummyJSON API - Registration
      ✓ should register with valid data
      ✓ should reject registration with invalid email
    Keychain Storage Service
      ✓ should save credentials to Keychain
      ✓ should retrieve credentials from Keychain
      ✓ should clear credentials from Keychain on logout
      ✓ should return null when retrieving non-existent credentials
    Authentication Flow Integration
      ✓ should complete login flow: validate -> call API -> save to Keychain
      ✓ should complete logout flow: clear Keychain

Test Suites: 1 passed, 1 total
Tests:       18 passed, 18 total
```

---

## Jest Unit Tests

### Test Coverage

The authentication test suite covers **4 main areas**:

#### 1. **Login Validation Schema** (4 tests)
Tests the Zod schema that validates login form input:
- ✓ Valid credentials are accepted
- ✓ Empty username is rejected
- ✓ Empty password is rejected
- ✓ Short passwords (< 6 chars) are rejected

**What it verifies:**
- Form validation works correctly on the client side
- Clear error messages are displayed to users

#### 2. **Registration Validation Schema** (4 tests)
Tests the Zod schema for registration form:
- ✓ Complete valid registration form passes validation
- ✓ Mismatched password confirmation is rejected
- ✓ Invalid email format is rejected
- ✓ Empty first name is rejected

**What it verifies:**
- Registration form enforces all required fields
- Cross-field validation (password matching) works
- Email format validation is strict

#### 3. **DummyJSON API Integration** (4 tests)
Tests real API calls to DummyJSON endpoints:
- ✓ Login with valid test credentials succeeds
- ✓ Login with invalid credentials fails with error
- ✓ Registration with valid data succeeds
- ✓ Registration with invalid email fails

**What it verifies:**
- Authentication API layer correctly calls DummyJSON endpoints
- API responses have the expected structure
- Error handling works for failed requests

**Note:** These tests make real network calls to DummyJSON. In CI/CD, consider mocking these calls.

#### 4. **Keychain Storage Service** (4 tests)
Tests secure credential storage using react-native-keychain:
- ✓ Credentials can be saved to Keychain
- ✓ Credentials can be retrieved from Keychain
- ✓ Credentials can be cleared (logout)
- ✓ Null is returned when no credentials exist

**What it verifies:**
- Secure storage works on Android
- Credentials persist across app restarts
- Logout properly clears all stored credentials

#### 5. **Integration Tests** (2 tests)
End-to-end authentication flow tests:
- ✓ Login flow: validate → call API → save to Keychain
- ✓ Logout flow: clear Keychain

**What it verifies:**
- All components work together correctly
- Authentication state flows properly through the system

### Running Tests

```bash
# Run specific test suite
npm test -- __tests__/auth.test.ts

# Run specific test case
npm test -- __tests__/auth.test.ts -t "Login Validation Schema"

# Run with detailed output
npm test -- __tests__/auth.test.ts --verbose

# Run with coverage report
npm test -- __tests__/auth.test.ts --coverage

# Watch mode (re-run on file changes)
npm test -- __tests__/auth.test.ts --watch
```

### Understanding Test Output

```
PASS __tests__/auth.test.ts                              # Test file status
  Authentication Tests                                   # Describe block
    Login Validation Schema                              # Test suite
      ✓ should validate correct login credentials (3 ms) # Passing test
      ✕ should reject empty username (1 ms)              # Failing test
```

Symbols:
- `✓` = Test passed
- `✕` = Test failed
- Number in parentheses = Execution time

---

## Manual Android Testing

### Prerequisites

1. Start Android emulator:
```bash
# List available emulators
emulator -list-avds

# Start emulator (replace "Pixel_5_API_30" with your emulator name)
emulator -avd Pixel_5_API_30
```

2. Build and run the app:
```bash
npm run android
```

This will:
- Compile TypeScript
- Build Android APK
- Install on emulator
- Start the app

### Test Scenario 1: Successful Login

**Steps:**
1. App launches with Login screen
2. Tap **Show Test Users** to load the public DummyJSON sample accounts
3. Tap a sample account to auto-fill credentials
4. Verify fields show:
   - Username: `[demo username]`
   - Password: `••••••••••`
5. Tap **Sign In** button
6. Wait for loading indicator

**Expected Result:**
- Loading spinner appears briefly
- Navigate to Home (authenticated); Profile shows the selected user's details.

**What's being tested:**
- Form validation passes
- API call succeeds
- Keychain stores token securely
- Redux state updates correctly
- Navigation works

---

### Test Scenario 2: Login with Invalid Credentials

**Steps:**
1. Enter username: `[test username]`
2. Enter password: `[test password]`
3. Tap **Sign In**

**Expected Result:**
- Brief loading state
- Error alert appears: "Login Error - invalid credentials"
- App stays on Login screen
- Form fields retained for correction

**What's being tested:**
- API error handling
- User feedback (error messages)
- Form state management

---

### Test Scenario 3: Form Validation (Empty Fields)

**Steps:**
1. Leave username empty
2. Tap **Sign In**

**Expected Result:**
- No API call is made (client-side validation)
- Error message appears below username field:
  - "Username is required"
- Form is not submitted

**Steps:**
1. Enter valid username
2. Leave password empty
3. Tap **Sign In**

**Expected Result:**
- Error message below password field:
  - "Password is required"

**What's being tested:**
- Client-side form validation
- Error message display
- Preventing invalid API calls

---

### Test Scenario 4: Password Requirements

**Steps:**
1. Enter username: `[test username]`
2. Enter any 5-character test password
3. Tap **Sign In**

**Expected Result:**
- Error message appears: "Password must be at least 6 characters"
- Form is not submitted

**What's being tested:**
- Password length validation
- Helpful error messages

---

### Test Scenario 5: User Registration

**Steps:**
1. On Login screen, tap **Create Account** (if button visible)
2. Fill registration form:
   - First Name: `John`
   - Last Name: `Doe`
   - Email: `john.doe@example.com`
   - Username: `[test username]`
   - Password: `[test password]`
   - Confirm Password: `[test password]`
3. Tap **Create Account**

**Expected Result:**
- Loading spinner appears
- Success alert: "Registration Successful"
- The alert explains that DummyJSON registration is simulated and does not
  create a persistent login.
- Tap **Go to Login** button
- Navigate back to Login screen
- Username field is cleared

**What's being tested:**
- Registration form validation
- DummyJSON registration API call
- Success/error handling
- Navigation flow

---

### Test Scenario 6: Registration Form Validation

**Steps:**
1. Try to register with mismatched passwords:
   - Password: `[test password]`
   - Confirm Password: a different test password
2. Blur the field (tap elsewhere)

**Expected Result:**
- Error message: "Passwords do not match"

**Steps:**
1. Enter invalid email: `notanemail`
2. Blur the email field

**Expected Result:**
- Error message: "Please enter a valid email"

**What's being tested:**
- Cross-field validation (password matching)
- Email validation
- Real-time validation on blur

---

### Test Scenario 7: Logout and Token Cleanup

**After successful login:**
1. Navigate to Profile screen (should already be there)
2. Verify user info is displayed
3. Tap **Logout** button at the bottom

**Expected Result:**
- Brief loading state
- Navigate back to Login screen
- Login screen is fresh (no stored data)
- Credentials are cleared from Android Keystore

**What's being tested:**
- Logout clears Redux state
- Keychain/secure storage is cleared
- Navigation returns to auth flow
- Stored token cannot be reused

---

### Test Scenario 8: Persistent Login (App Restart)

**Steps:**
1. Successfully log in with test user
2. Navigate to Profile screen
3. Close app (or navigate away and return)
4. Kill and restart the app

**Expected Result:**
- **Without fix:** App would go to Login screen (token lost)
- **With fix:** App navigates directly to Profile screen (token recovered from Keychain)

**What's being tested:**
- Keychain persistence works across app restarts
- AppBootstrapper correctly restores session
- Redux state hydrates from secure storage

---

## Test Accounts

### DummyJSON Test Credentials

The following test accounts are available on DummyJSON:

| Name | Username | Password | Email |
|------|----------|----------|-------|
| Emily Johnson | `[demo username]` | `[demo password]` | emily.johnson@x.dummyjson.com |
| Michael Williams | `[demo username]` | `[demo password]` | michael.williams@x.dummyjson.com |
| Sophia Brown | `[demo username]` | `[demo password]` | sophia.brown@x.dummyjson.com |

**Note:** The DummyJSON `/users/add` endpoint doesn't authenticate, so after registration you must log in with the same credentials you just created.

### Creating Custom Test Accounts

Since DummyJSON registration doesn't create authenticable accounts, for testing registration you can:
1. Use the UI to register with any username/email
2. See the success message
3. Then manually log in with any existing test account

---

## Troubleshooting

### Issue: "Login failed: network error"

**Cause:** DummyJSON API is unreachable

**Solution:**
1. Check internet connection
2. Verify DummyJSON is online: `curl https://dummyjson.com/users/1`
3. Check emulator has internet access
4. Try on a physical device

---

### Issue: "Cannot read properties of undefined (reading 'token')"

**Cause:** DummyJSON API response format changed

**Solution:**
1. Check `src/services/api/authApi.ts`
2. Verify response structure matches expectations
3. Add console.log() to debug API response
4. Update type definitions if API changed

---

### Issue: Keychain error on Android: "No credentials found"

**Cause:** This is normal - no credentials are stored yet

**Solution:**
- This message appears on first login attempt
- Credentials will be stored after successful login
- If persists, check Android Keystore is available

---

### Issue: "TypeError: Cannot read properties of undefined (reading 'username')"

**Cause:** Redux state is not properly initialized

**Solution:**
1. Check `src/app/slices/authSlice.ts` has initial state
2. Verify `Provider` wraps app in `App.tsx`
3. Clear Redux state: `npx redux-persist purge`

---

### Issue: Tests fail with "Cannot use import statement outside a module"

**Cause:** Jest configuration issue with ESM modules

**Solution:**
```bash
# Clear Jest cache
npm test -- --clearCache

# Then run tests again
npm test -- __tests__/auth.test.ts
```

---

### Issue: Emulator very slow or not responsive

**Solution:**
```bash
# Close emulator and restart
emulator -avd Pixel_5_API_30 -wipe-data -no-window

# Or use a different emulator with hardware acceleration
emulator -avd Pixel_5_API_30 -accel on
```

---

## Implementation Details for Viva

### Key Design Decisions

1. **Keychain vs AsyncStorage**
   - Keychain uses Android Keystore (hardware-backed encryption)
   - AsyncStorage is not secure (plain text)
   - Tokens never stored in AsyncStorage

2. **Zod for Validation**
   - Type-safe schema validation
   - Reusable in both frontend and backend
   - Clear error messages per field

3. **React Hook Form Integration**
   - Minimal re-renders
   - Easy form state management
   - Integrates with Zod via resolver

4. **DummyJSON API**
   - Simulates real authentication flow
   - Login returns JWT token
   - Registration creates user (no token returned)

5. **Redux for Auth State**
   - Centralized auth state
   - Accessible from any component
   - Persisted to Keychain

6. **Navigation Based on Auth**
   - RootNavigator checks `auth.user`
   - Renders AuthNavigator if no user
   - Renders AppNavigator if authenticated

---

## CI/CD Considerations

For automated testing in CI/CD pipelines:

```bash
# Run tests with no network calls (mock DummyJSON)
npm test -- __tests__/auth.test.ts --testEnvironment=node

# Generate coverage report
npm test -- __tests__/auth.test.ts --coverage --coverageReporters=html

# Run all checks (TypeScript + ESLint + Tests)
npm run type-check && npm run lint && npm test
```

---

## Summary

The Orbit authentication system is thoroughly tested across:
- **Unit tests:** 18 Jest test cases covering validation, API, storage, and integration
- **Manual testing:** 8 test scenarios covering real-world usage on Android
- **Code quality:** TypeScript strict mode, ESLint, and form validation

This ensures the authentication feature is production-ready and secure.
