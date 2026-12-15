import React from 'react';
import { Alert, Text, TextInput, TouchableOpacity } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { LoginScreen } from '../../features/auth/screens/LoginScreen';
import { RegisterScreen } from '../../features/auth/screens/RegisterScreen';
import { getDummyJSONTestUsers, loginWithDummyJSON, registerWithDummyJSON } from '../../services/api/authApi';
import { keychainService } from '../../services/storage/keychainService';

const mockDispatch = jest.fn();
jest.mock('react-native-safe-area-context', () => ({ SafeAreaView: require('react-native').View }));
jest.mock('../../app/hooks', () => ({ useAppDispatch: () => mockDispatch }));
jest.mock('../../services/api/authApi', () => ({
  loginWithDummyJSON: jest.fn(), getDummyJSONTestUsers: jest.fn(), registerWithDummyJSON: jest.fn(),
}));
jest.mock('../../services/storage/keychainService', () => ({
  keychainService: { saveCredentials: jest.fn() },
}));

const navigation = { navigate: jest.fn() } as unknown as React.ComponentProps<typeof LoginScreen>['navigation'];
const route = { key: 'login', name: 'Login' } as React.ComponentProps<typeof LoginScreen>['route'];

beforeEach(() => jest.clearAllMocks());

it('opens registration from the login screen', () => {
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  act(() => { renderer = ReactTestRenderer.create(<LoginScreen navigation={navigation} route={route} />); });
  if (!renderer) throw new Error('Login did not render');
  const tree = renderer;
  act(() => tree.root.findByProps({ accessibilityLabel: 'Create an account' }).props.onPress());
  expect(navigation.navigate).toHaveBeenCalledWith('Register');
  act(() => tree.unmount());
});

it('shows only the registration success title and navigates to login', async () => {
  jest.mocked(registerWithDummyJSON).mockResolvedValue({
    id: 1, username: 'testuser', email: 'test@example.org', firstName: 'Test', lastName: 'User',
    password: 'Password123',
  });
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  const registerNavigation = { navigate: jest.fn() } as unknown as React.ComponentProps<typeof RegisterScreen>['navigation'];
  const registerRoute = { key: 'register', name: 'Register' } as React.ComponentProps<typeof RegisterScreen>['route'];
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  act(() => { renderer = ReactTestRenderer.create(<RegisterScreen navigation={registerNavigation} route={registerRoute} />); });
  if (!renderer) throw new Error('Registration did not render');
  const tree = renderer;
  const inputs = tree.root.findAllByType(TextInput);
  const values = ['Test', 'User', 'test@example.org', 'testuser', 'Password123', 'Password123'];
  act(() => inputs.forEach((input, index) => input.props.onChangeText(values[index])));
  const createButton = tree.root.findAllByType(TouchableOpacity).find((button) =>
    button.findAllByType(Text).some((text) => text.props.children === 'Create Account'));
  if (!createButton) throw new Error('Create account button not found');
  await act(async () => createButton.props.onPress());
  expect(alert).toHaveBeenCalledWith(
    'Registration Successful',
    undefined,
    [{ text: 'Go to Login', onPress: expect.any(Function) }],
  );
  act(() => alert.mock.calls[0][2]?.[0].onPress?.());
  expect(registerNavigation.navigate).toHaveBeenCalledWith('Login');
  alert.mockRestore();
  act(() => tree.unmount());
});

it('does not authenticate if secure token storage fails', async () => {
  jest.mocked(loginWithDummyJSON).mockResolvedValue({
    id: 1, username: 'testuser', email: 'test@example.org', firstName: 'Test',
    lastName: 'User', gender: '', image: '', accessToken: 'access-token', refreshToken: '',
  });

  jest.mocked(keychainService.saveCredentials).mockRejectedValue(new Error('Storage unavailable'));
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  act(() => { renderer = ReactTestRenderer.create(<LoginScreen navigation={navigation} route={route} />); });
  if (!renderer) throw new Error('Login did not render');
  const tree = renderer;
  const inputs = tree.root.findAllByType(TextInput);
  act(() => {
    inputs[0].props.onChangeText('testuser');
    inputs[1].props.onChangeText('Password123');
  });
  await act(async () => tree.root.findByProps({ accessibilityLabel: 'Sign in' }).props.onPress());
  expect(keychainService.saveCredentials).toHaveBeenCalledWith(expect.objectContaining({ token: 'access-token' }));
  expect(mockDispatch.mock.calls.some(([action]) => action.type === 'auth/loginSuccess')).toBe(false);
  expect(mockDispatch.mock.calls.some(([action]) => action.type === 'auth/loginFailure')).toBe(true);
  expect(alert).toHaveBeenCalledWith('Login Error', 'Storage unavailable');
  alert.mockRestore();
  act(() => tree.unmount());
});

it('loads sample accounts and fills the form without displaying passwords', async () => {
  jest.mocked(getDummyJSONTestUsers).mockResolvedValue([
    { id: 1, username: 'testuser', password: 'fixture-password', firstName: 'Test', lastName: 'User' },
  ]);
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  act(() => { renderer = ReactTestRenderer.create(<LoginScreen navigation={navigation} route={route} />); });
  if (!renderer) throw new Error('Login did not render');
  const tree = renderer;
  await act(async () => tree.root.findByProps({ accessibilityLabel: 'Show test users' }).props.onPress());
  expect(tree.root.findAllByProps({ children: 'fixture-password' })).toHaveLength(0);
  act(() => tree.root.findByProps({ accessibilityLabel: 'Use test account testuser' }).props.onPress());
  const inputs = tree.root.findAllByType(TextInput);
  expect(inputs[0].props.value).toBe('testuser');
  expect(inputs[1].props.value).toBe('fixture-password');
  act(() => tree.unmount());
});

it('allows retrying when sample accounts cannot be loaded', async () => {
  jest.mocked(getDummyJSONTestUsers)
    .mockRejectedValueOnce(new Error('Sample service unavailable'))
    .mockResolvedValueOnce([{ id: 1, username: 'testuser', password: 'fixture-password',
      firstName: 'Test', lastName: 'User' }]);
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  act(() => { renderer = ReactTestRenderer.create(<LoginScreen navigation={navigation} route={route} />); });
  if (!renderer) throw new Error('Login did not render');
  const tree = renderer;
  await act(async () => tree.root.findByProps({ accessibilityLabel: 'Show test users' }).props.onPress());
  expect(tree.root.findByProps({ children: 'Sample service unavailable' })).toBeTruthy();
  await act(async () => tree.root.findByProps({ accessibilityLabel: 'Retry loading test users' }).props.onPress());
  expect(tree.root.findByProps({ accessibilityLabel: 'Use test account testuser' })).toBeTruthy();
  act(() => tree.unmount());
});
