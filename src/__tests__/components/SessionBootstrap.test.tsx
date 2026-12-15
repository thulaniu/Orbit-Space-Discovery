import React from 'react';
import { Alert } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import App from '../../../App';
import { store } from '../../app/store';
import { logout } from '../../app/slices/authSlice';
import { validateDummyJSONSession } from '../../services/api/authApi';
import { keychainService } from '../../services/storage/keychainService';

jest.mock('react-native-safe-area-context', () => ({
  SafeAreaProvider: require('react-native').View,
}));
jest.mock('../../navigation/RootNavigator', () => ({
  RootNavigator: () => require('react').createElement(require('react-native').Text, null, 'Root ready'),
}));
jest.mock('../../services/storage/keychainService', () => ({
  keychainService: { getCredentials: jest.fn(), clearCredentials: jest.fn() },
}));
jest.mock('../../services/storage/asyncStorageService', () => ({
  asyncStorageService: { getFavorites: jest.fn().mockResolvedValue([]), saveFavorites: jest.fn().mockResolvedValue(undefined) },
}));
jest.mock('../../services/api/authApi', () => ({ validateDummyJSONSession: jest.fn() }));
jest.mock('react-native-file-access', () => ({ Dirs: { DocumentDir: '/documents' }, FileSystem: {} }));

const credentials = {
  token: 'test-token', user: { id: 7, username: 'test', email: 'test@example.org', firstName: 'Test', lastName: 'User' },
};

beforeEach(() => {
  jest.clearAllMocks();
  store.dispatch(logout());
  jest.mocked(keychainService.getCredentials).mockResolvedValue(credentials);
  jest.mocked(keychainService.clearCredentials).mockResolvedValue();
});

it('clears an expired saved session before opening the app', async () => {
  jest.mocked(validateDummyJSONSession).mockResolvedValue(false);
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  let tree: ReactTestRenderer.ReactTestRenderer | undefined;
  await act(async () => { tree = ReactTestRenderer.create(<App />); });
  expect(keychainService.clearCredentials).toHaveBeenCalledTimes(1);
  expect(store.getState().auth.user).toBeNull();
  expect(alert).toHaveBeenCalledWith('Session expired', expect.any(String));
  act(() => tree?.unmount());
  alert.mockRestore();
});

it('shows retry without deleting credentials if session verification fails', async () => {
  jest.mocked(validateDummyJSONSession).mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(true);
  const error = jest.spyOn(console, 'error').mockImplementation(() => {});
  let tree: ReactTestRenderer.ReactTestRenderer | undefined;
  await act(async () => { tree = ReactTestRenderer.create(<App />); });
  if (!tree) throw new Error('App did not render');
  expect(keychainService.clearCredentials).not.toHaveBeenCalled();
  await act(async () => tree?.root.findByProps({ accessibilityLabel: 'Try again' }).props.onPress());
  expect(store.getState().auth.user).toEqual(credentials.user);
  act(() => tree?.unmount());
  error.mockRestore();
});
