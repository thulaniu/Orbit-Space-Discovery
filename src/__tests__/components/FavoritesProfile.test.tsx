import React from 'react';
import { Alert, Linking, Text } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { FavoritesScreen } from '../../features/favorites/screens/FavoritesScreen';
import { ProfileScreen } from '../../features/profile/screens/ProfileScreen';
import { DiscoveryCard } from '../../components/DiscoveryCard';
import { PhotoGallery } from '../../components/PhotoGallery';
import { Favorite, User } from '../../types';
import { keychainService } from '../../services/storage/keychainService';

const mockDispatch = jest.fn();
let mockFavorites: Favorite[] = [];
let mockUser: User | null = null;
jest.mock('@react-navigation/native', () => ({ useIsFocused: () => true }));
jest.mock('react-native-safe-area-context', () => ({ SafeAreaView: require('react-native').View }));
jest.mock('react-native-feather', () => ({
  Bookmark: 'Bookmark', ChevronRight: 'ChevronRight', Edit3: 'Edit3', Heart: 'Heart',
  Image: 'Image', X: 'X', LogOut: 'LogOut', Mail: 'Mail', Settings: 'Settings',
  Shield: 'Shield', User: 'User',
}));
jest.mock('react-redux', () => ({
  useDispatch: () => mockDispatch,
  useSelector: (selector: (state: object) => unknown) => selector({ favorites: { items: mockFavorites } }),
}));
jest.mock('../../app/hooks', () => ({
  useAppDispatch: () => mockDispatch,
  useAppSelector: (selector: (state: object) => unknown) => selector({ auth: { user: mockUser } }),
}));
jest.mock('../../components/DiscoveryCard', () => ({ DiscoveryCard: () => null }));
jest.mock('../../components/PhotoGallery', () => ({ PhotoGallery: () => null }));
jest.mock('../../services/storage/keychainService', () => ({
  keychainService: { clearCredentials: jest.fn() },
}));
jest.mock('../../services/storage/asyncStorageService', () => ({
  asyncStorageService: { getFavorites: jest.fn().mockResolvedValue([]) },
}));

const favorite: Favorite = {
  id: '42', source: 'spaceflight-news', title: 'Saved discovery',
  summary: 'A story', publishedAt: '2026-12-01', savedAt: '2026-12-02',
  note: 'My personal note', photoUrls: ['file://photo.png'],
};
const navigation = { navigate: jest.fn() } as unknown as React.ComponentProps<typeof FavoritesScreen>['navigation'];
const route = { key: 'favorites', name: 'FavoritesScreen' } as React.ComponentProps<typeof FavoritesScreen>['route'];

beforeEach(() => {
  jest.clearAllMocks();
  mockFavorites = [favorite];
  mockUser = { id: 1, firstName: 'Alex', lastName: 'Star', email: 'alex@example.org', username: 'alex' };
});

it('shows saved personal content and navigates to edit it', () => {
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  act(() => { renderer = ReactTestRenderer.create(<FavoritesScreen navigation={navigation} route={route} />); });
  if (!renderer) throw new Error('Favorites did not render');
  const tree = renderer;
  expect(tree.root.findAllByType(Text).some((text) => text.props.children === 'My personal note')).toBe(true);
  act(() => tree.root.findByProps({ accessibilityLabel: 'View personal notes and photos for Saved discovery' }).props.onPress());
  expect(tree.root.findByType(PhotoGallery).props.photoUrls).toEqual(['file://photo.png']);
  expect(tree.root.findByType(PhotoGallery).props.onRemovePhoto).toBeUndefined();
  act(() => tree.root.findByProps({ accessibilityLabel: 'View full details and edit' }).props.onPress());
  expect(navigation.navigate).toHaveBeenCalledWith('DetailsScreen', { itemId: '42', source: 'spaceflight-news' });
  act(() => tree.unmount());
});

it('confirms removal of a favorite with personal content', () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  act(() => { renderer = ReactTestRenderer.create(<FavoritesScreen navigation={navigation} route={route} />); });
  if (!renderer) throw new Error('Favorites did not render');
  const tree = renderer;
  act(() => tree.root.findByType(DiscoveryCard).props.onFavoritePress(favorite));
  expect(alert).toHaveBeenCalledWith('Remove Favorite', expect.stringContaining('note and photos'), expect.any(Array));
  act(() => alert.mock.calls[0][2]?.[1]?.onPress?.());
  expect(mockDispatch).toHaveBeenCalledWith({ type: 'favorites/removeFavorite', payload: '42' });
  alert.mockRestore();
  act(() => tree.unmount());
});

it('shows an empty state when no discoveries are saved', () => {
  mockFavorites = [];
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  act(() => { renderer = ReactTestRenderer.create(<FavoritesScreen navigation={navigation} route={route} />); });
  if (!renderer) throw new Error('Favorites did not render');
  const tree = renderer;
  expect(tree.root.findAllByType(Text).some((text) => text.props.children === 'Your universe awaits')).toBe(true);
  act(() => tree.unmount());
});

it('shows the signed-in user and opens device settings', async () => {
  const settings = jest.spyOn(Linking, 'openSettings').mockResolvedValue();
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  act(() => { renderer = ReactTestRenderer.create(<ProfileScreen />); });
  if (!renderer) throw new Error('Profile did not render');
  const tree = renderer;
  expect(tree.root.findAllByType(Text).some((text) => text.props.children === 'Alex Star')).toBe(true);
  expect(tree.root.findAllByType(Text).some((text) => text.props.children === 'alex@example.org')).toBe(true);
  await act(async () => tree.root.findByProps({ accessibilityLabel: 'Open device app settings' }).props.onPress());
  expect(settings).toHaveBeenCalledTimes(1);
  settings.mockRestore();
  act(() => tree.unmount());
});

it('clears secure credentials before signing out', async () => {
  jest.mocked(keychainService.clearCredentials).mockResolvedValue();
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  act(() => { renderer = ReactTestRenderer.create(<ProfileScreen />); });
  if (!renderer) throw new Error('Profile did not render');
  const tree = renderer;
  act(() => tree.root.findByProps({ accessibilityLabel: 'Sign out' }).props.onPress());
  expect(mockDispatch).not.toHaveBeenCalled();
  await act(async () => { await alert.mock.calls[0][2]?.[1]?.onPress?.(); });
  expect(keychainService.clearCredentials).toHaveBeenCalledTimes(1);
  expect(mockDispatch).toHaveBeenCalledWith({ type: 'auth/logout', payload: undefined });
  alert.mockRestore();
  act(() => tree.unmount());
});

it('retains the session and reports an error if secure sign-out fails', async () => {
  jest.mocked(keychainService.clearCredentials).mockRejectedValue(new Error('Storage unavailable'));
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  const log = jest.spyOn(console, 'error').mockImplementation(() => {});
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  act(() => { renderer = ReactTestRenderer.create(<ProfileScreen />); });
  if (!renderer) throw new Error('Profile did not render');
  const tree = renderer;
  act(() => tree.root.findByProps({ accessibilityLabel: 'Sign out' }).props.onPress());
  await act(async () => { await alert.mock.calls[0][2]?.[1]?.onPress?.(); });
  expect(mockDispatch).not.toHaveBeenCalled();
  expect(alert).toHaveBeenLastCalledWith('Error', 'Failed to logout. Please try again.');
  expect(tree.root.findByProps({ accessibilityLabel: 'Sign out' })).toBeTruthy();
  log.mockRestore();
  alert.mockRestore();
  act(() => tree.unmount());
});
