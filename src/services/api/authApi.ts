/**
 * DummyJSON Authentication API
 * Handles login and registration with DummyJSON public API
 */

const DUMMYJSON_API = 'https://dummyjson.com';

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
 * @example
 * const response = await loginWithDummyJSON('emilys', 'emilypass');
 * // response.accessToken is the auth token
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

/**
 * Get sample DummyJSON test users (for development)
 * @see https://dummyjson.com/docs/users
 */
export const DUMMYJSON_TEST_USERS = [
  { username: 'emilys', password: 'emilypass', firstName: 'Emily', lastName: 'Johnson' },
  { username: 'michaelw', password: 'michaelwpass', firstName: 'Michael', lastName: 'Williams' },
  { username: 'sophiab', password: 'sophiabpass', firstName: 'Sophia', lastName: 'Brown' },
];
