import React from 'react';
import { Alert, TextInput } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { LoginScreen } from '../../features/auth/screens/LoginScreen';
import { loginWithDummyJSON } from '../../services/api/authApi';
import { keychainService } from '../../services/storage/keychainService';

const mockDispatch = jest.fn();
jest.mock('react-native-safe-area-context', () => ({ SafeAreaView: require('react-native').View }));
jest.mock('../../app/hooks', () => ({ useAppDispatch: () => mockDispatch }));
jest.mock('../../services/api/authApi', () => ({ loginWithDummyJSON: jest.fn() }));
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
