import React from 'react';
import { AccessibilityInfo, Text } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { HomeScreen } from '../../features/home/screens/HomeScreen';
import { DiscoveryItem } from '../../types';

const mockDispatch = jest.fn();
const mockApodQuery = jest.fn();
const mockArticlesQuery = jest.fn();

jest.mock('@react-navigation/native', () => ({ useIsFocused: () => true }));
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: require('react-native').View,
}));
jest.mock('react-native-feather', () => ({
  AlertCircle: 'AlertCircle',
  Aperture: 'Aperture',
  ArrowRight: 'ArrowRight',
  Compass: 'Compass',
  Heart: 'Heart',
  User: 'User',
}));
jest.mock('react-redux', () => ({
  useDispatch: () => mockDispatch,
  useSelector: (selector: (state: object) => unknown) => selector({
    auth: { user: { firstName: 'Sophia' } },
    favorites: { items: [] },
  }),
}));
jest.mock('../../services/api/nasaApi', () => ({ useGetApodQuery: () => mockApodQuery() }));
jest.mock('../../services/api/spaceflightNewsApi', () => ({ useGetArticlesQuery: () => mockArticlesQuery() }));

const apod: DiscoveryItem = {
  id: '2026-09-11',
  source: 'nasa-apod',
  title: 'The Southern Pinwheel',
  summary: 'A galaxy',
  publishedAt: '2026-09-11',
};
const article: DiscoveryItem = {
  id: '42',
  source: 'spaceflight-news',
  title: 'Latest space article',
  summary: 'Space news',
  publishedAt: '2026-09-12',
};

const parentNavigate = jest.fn();
const navigate = jest.fn();
const navigation = {} as React.ComponentProps<typeof HomeScreen>['navigation'];
Object.assign(navigation, {
  navigate,
  getParent: () => ({ navigate: parentNavigate }),
});
const route = { key: 'home', name: 'HomeScreen' } as React.ComponentProps<typeof HomeScreen>['route'];

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true);
});

afterEach(() => jest.restoreAllMocks());

it('shows live discoveries and preserves navigation and favorite actions', async () => {
  mockApodQuery.mockReturnValue({ data: apod, isLoading: false, refetch: jest.fn() });
  mockArticlesQuery.mockReturnValue({ data: [article], isLoading: false, refetch: jest.fn() });
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  await act(async () => {
    renderer = ReactTestRenderer.create(<HomeScreen navigation={navigation} route={route} />);
  });
  if (!renderer) throw new Error('Home did not render');
  const tree = renderer;
  expect(tree.root.findAllByType(Text).some((node) => node.props.children === 'Latest Discoveries')).toBe(true);

  act(() => tree.root.findByProps({ accessibilityLabel: 'Open profile' }).props.onPress());
  act(() => tree.root.findByProps({ accessibilityLabel: 'Explore space discoveries' }).props.onPress());
  act(() => tree.root.findByProps({ accessibilityLabel: 'View details for Latest space article' }).props.onPress());
  expect(parentNavigate).toHaveBeenNthCalledWith(1, 'ProfileStack');
  expect(parentNavigate).toHaveBeenNthCalledWith(2, 'ExploreStack');
  expect(navigate).toHaveBeenCalledWith('DetailsScreen', { itemId: '42', source: 'spaceflight-news' });
  act(() => tree.root.findAllByProps({ accessibilityLabel: 'Add to favorites' })[0].props.onPress({
    stopPropagation: jest.fn(),
  }));
  expect(mockDispatch).toHaveBeenCalledWith(expect.objectContaining({
    type: 'favorites/addFavorite',
    payload: expect.objectContaining({ favorite: expect.objectContaining({ id: apod.id }) }),
  }));
  act(() => tree.unmount());
});

it('keeps news available and retries when the APOD request fails', async () => {
  const retry = jest.fn();
  mockApodQuery.mockReturnValue({ error: { status: 500 }, isLoading: false, refetch: retry });
  mockArticlesQuery.mockReturnValue({ data: [article], isLoading: false, refetch: jest.fn() });
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  await act(async () => {
    renderer = ReactTestRenderer.create(<HomeScreen navigation={navigation} route={route} />);
  });
  if (!renderer) throw new Error('Home did not render');
  const tree = renderer;
  expect(tree.root.findAllByType(Text).some(
    (node) => node.props.children === "Failed to load today's astronomy picture",
  )).toBe(true);
  expect(tree.root.findByProps({ accessibilityLabel: 'View details for Latest space article' })).toBeDefined();
  act(() => tree.root.findByProps({ accessibilityLabel: 'Try again' }).props.onPress());
  expect(retry).toHaveBeenCalledTimes(1);
  act(() => tree.unmount());
});

it('shows independent loading and empty states', async () => {
  mockApodQuery.mockReturnValue({ isLoading: true, refetch: jest.fn() });
  mockArticlesQuery.mockReturnValue({ data: [], isLoading: false, refetch: jest.fn() });
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  await act(async () => {
    renderer = ReactTestRenderer.create(<HomeScreen navigation={navigation} route={route} />);
  });
  if (!renderer) throw new Error('Home did not render');
  const tree = renderer;
  const messages = tree.root.findAllByType(Text).map((node) => node.props.children);
  expect(messages).toContain("Loading today's discovery...");
  expect(messages).toContain('No discoveries yet');
  act(() => tree.unmount());
});
