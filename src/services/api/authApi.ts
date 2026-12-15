/**
 * DummyJSON Authentication API
 * Handles login and registration with DummyJSON public API
 */

const DUMMYJSON_API = 'https://dummyjson.com';

export async function validateDummyJSONSession(token: string, userId: number): Promise<boolean> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(`${DUMMYJSON_API}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: controller.signal,
    });
    if (response.status === 401 || response.status === 403) return false;
    if (!response.ok) throw new Error('Unable to verify the session with DummyJSON.');
    const data: unknown = await response.json();
    if (!data || typeof data !== 'object' || !('id' in data) || typeof data.id !== 'number') {
      throw new Error('Invalid session validation response.');
    }
    return data.id === userId;
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * DummyJSON Login Response
 * @see https://dummyjson.com/docs/users
 */
export interface DummyJSONLoginResponse {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  gender: string;
  image: string;
  accessToken: string;
  refreshToken: string;
}

/**
 * DummyJSON User Registration Payload
 */
export interface DummyJSONUserPayload {
  username: string;
  password: string;
  firstName?: string;
  lastName?: string;
  email?: string;
}

/**
 * DummyJSON Add User Response
 */
export interface DummyJSONAddUserResponse {
  id: number;
  username: string;
  password: string;
  firstName?: string;
  lastName?: string;
  email?: string;
}

/**
 * Login with DummyJSON API
 * @param username - User's username
 * @param password - User's password
 * @returns Login response with an access token
 * @throws Error if login fails
 *
 */
export async function loginWithDummyJSON(
  username: string,
  password: string
): Promise<DummyJSONLoginResponse> {
  try {
    const response = await fetch(`${DUMMYJSON_API}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, password }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const message = errorData.message || 'Login failed';
      throw new Error(message);
    }

    const data: DummyJSONLoginResponse = await response.json();
    if (typeof data.accessToken !== 'string' || !data.accessToken.trim()) {
      throw new Error('Login response did not include an access token');
    }
    return data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Network error during login');
  }
}

/**
 * Register (simulate) a new user with DummyJSON
 * Note: DummyJSON's /users/add endpoint creates a user but doesn't
 * authenticate or persist it. The app directs the user to an existing test account.
 *
 * @param userData - User registration data
 * @returns Created user data (without token)
 * @throws Error if registration fails
 */
export async function registerWithDummyJSON(
  userData: DummyJSONUserPayload
): Promise<DummyJSONAddUserResponse> {
  try {
    const response = await fetch(`${DUMMYJSON_API}/users/add`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const message = errorData.message || 'Registration failed';
      throw new Error(message);
    }

    const data: DummyJSONAddUserResponse = await response.json();
    return data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Network error during registration');
  }
}

export interface DummyJSONTestUser {
  id: number;
  username: string;
  password: string;
  firstName: string;
  lastName: string;
}

function isTestUser(value: unknown): value is DummyJSONTestUser {
  if (!value || typeof value !== 'object') return false;
  const user = value as Record<string, unknown>;
  return typeof user.id === 'number' &&
    typeof user.username === 'string' && user.username.length > 0 &&
    typeof user.password === 'string' && user.password.length > 0 &&
    typeof user.firstName === 'string' && user.firstName.length > 0 &&
    typeof user.lastName === 'string' && user.lastName.length > 0;
}

export async function getDummyJSONTestUsers(): Promise<DummyJSONTestUser[]> {
  const response = await fetch(
    `${DUMMYJSON_API}/users?limit=3&select=username,password,firstName,lastName`,
  );
  if (!response.ok) throw new Error('Unable to load DummyJSON test users');
  const data: unknown = await response.json();
  if (!data || typeof data !== 'object' || !('users' in data) || !Array.isArray(data.users)) {
    throw new Error('Invalid DummyJSON test user response');
  }
  const users: unknown[] = data.users;
  if (!users.length || !users.every(isTestUser)) {
    throw new Error('Invalid DummyJSON test user response');
  }
  return users;
}
