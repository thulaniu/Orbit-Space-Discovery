import React from 'react';
import { AccessibilityInfo, FlatList } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { ExploreScreen } from '../../features/explore/screens/ExploreScreen';
import { ArticleCategory } from '../../services/api/spaceflightNewsApi';
import { DiscoveryItem } from '../../types';

const mockDispatch = jest.fn();
const mockQuery = jest.fn();
jest.mock('@react-navigation/native', () => ({ useIsFocused: () => true }));
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: require('react-native').View,
}));
jest.mock('react-native-feather', () => ({
  AlertCircle: 'AlertCircle', Heart: 'Heart', Search: 'Search', X: 'X',
}));
jest.mock('react-redux', () => ({
  useDispatch: () => mockDispatch,
  useSelector: (selector: (state: object) => unknown) => selector({ favorites: { items: [] } }),
}));
jest.mock('../../services/api/spaceflightNewsApi', () => ({
  useGetArticlesQuery: (args: object) => mockQuery(args),
}));

const item = (id: number): DiscoveryItem => ({
  id: String(id),
  source: 'spaceflight-news',
  title: `Article ${id}`,
  summary: 'Space news',
  publishedAt: '2026-01-01',
});
const firstPage = Array.from({ length: 20 }, (_, index) => item(index + 1));
const secondPage = [item(21), item(22)];
const filteredPage = [item(50)];
const navigate = jest.fn();
const navigation = {} as React.ComponentProps<typeof ExploreScreen>['navigation'];
Object.assign(navigation, { navigate });
const route = { key: 'explore', name: 'ExploreScreen' } as React.ComponentProps<typeof ExploreScreen>['route'];

beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true);
});
afterEach(() => {
  jest.restoreAllMocks();
  jest.clearAllTimers();
  jest.useRealTimers();
});

it('retains earlier pages, stops at the last page, and navigates by ID', async () => {
  mockQuery.mockImplementation(({ page }: { page: number }) => ({
    currentData: page === 1 ? firstPage : secondPage,
    isFetching: false,
    isError: false,
    refetch: jest.fn(),
  }));
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  await act(async () => {
    renderer = ReactTestRenderer.create(<ExploreScreen navigation={navigation} route={route} />);
  });
  if (!renderer) throw new Error('Explore did not render');
  const tree = renderer;
  expect(tree.root.findByType(FlatList).props.data).toHaveLength(20);
  act(() => tree.root.findByProps({ accessibilityLabel: 'View details for Article 1' }).props.onPress());
  expect(navigate).toHaveBeenCalledWith('DetailsScreen', { itemId: '1', source: 'spaceflight-news' });
  act(() => tree.root.findByType(FlatList).props.onEndReached());
  expect(tree.root.findByType(FlatList).props.data).toHaveLength(22);
  act(() => tree.root.findByType(FlatList).props.onEndReached());
  expect(mockQuery.mock.calls.some(([args]) => args.page === 3)).toBe(false);
  act(() => tree.unmount());
});

it('debounces search and applies category to the server query from page one', async () => {
  mockQuery.mockImplementation(({ category, search }: { category: ArticleCategory; search?: string }) => ({
    currentData: category === 'all' && !search ? firstPage : filteredPage,
    isFetching: false,
    isError: false,
    refetch: jest.fn(),
  }));
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  await act(async () => {
    renderer = ReactTestRenderer.create(<ExploreScreen navigation={navigation} route={route} />);
  });
  if (!renderer) throw new Error('Explore did not render');
  const tree = renderer;
  act(() => tree.root.findByType(FlatList).props.onEndReached());
  const searchInput = tree.root.findByProps({ accessibilityLabel: 'Search articles' });
  act(() => searchInput.props.onChangeText('m'));
  expect(tree.root.findByProps({ accessibilityLabel: 'Search articles' })).toBe(searchInput);
  act(() => searchInput.props.onChangeText('moon'));
  act(() => jest.advanceTimersByTime(499));
  expect(mockQuery.mock.calls.some(([args]) => args.search === 'moon')).toBe(false);
  act(() => jest.advanceTimersByTime(1));
  expect(mockQuery).toHaveBeenLastCalledWith(expect.objectContaining({ page: 1, search: 'moon', category: 'all' }));
  act(() => tree.root.findByProps({ accessibilityLabel: 'Launches category' }).props.onPress());
  expect(mockQuery).toHaveBeenLastCalledWith(expect.objectContaining({ page: 1, search: 'moon', category: 'launches' }));
  expect(tree.root.findByType(FlatList).props.data.map((article: DiscoveryItem) => article.id)).toEqual(['50']);
  act(() => tree.unmount());
});

it('keeps existing results and offers retry if another page fails', async () => {
  const retry = jest.fn();
  mockQuery.mockImplementation(({ page }: { page: number }) => page === 1
    ? { currentData: firstPage, isFetching: false, isError: false, refetch: retry }
    : { currentData: undefined, isFetching: false, isError: true, refetch: retry });
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  await act(async () => {
    renderer = ReactTestRenderer.create(<ExploreScreen navigation={navigation} route={route} />);
  });
  if (!renderer) throw new Error('Explore did not render');
  const tree = renderer;
  act(() => tree.root.findByType(FlatList).props.onEndReached());
  expect(tree.root.findByType(FlatList).props.data).toHaveLength(20);
  act(() => tree.root.findByProps({ accessibilityLabel: 'Try again' }).props.onPress());
  expect(retry).toHaveBeenCalledTimes(1);
  act(() => tree.unmount());
});

it('refreshes page one and discards older loaded pages', async () => {
  let pageOneData = firstPage;
  const refetch = jest.fn().mockImplementation(async () => {
    pageOneData = filteredPage;
    return { data: filteredPage };
  });
  mockQuery.mockImplementation(({ page }: { page: number }) => ({
    currentData: page === 1 ? pageOneData : secondPage,
    isFetching: false,
    isError: false,
    refetch,
  }));
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  await act(async () => {
    renderer = ReactTestRenderer.create(<ExploreScreen navigation={navigation} route={route} />);
  });
  if (!renderer) throw new Error('Explore did not render');
  const tree = renderer;
  act(() => tree.root.findByType(FlatList).props.onEndReached());
  expect(tree.root.findByType(FlatList).props.data).toHaveLength(22);
  await act(async () => tree.root.findByType(FlatList).props.refreshControl.props.onRefresh());
  expect(refetch).toHaveBeenCalledTimes(1);
  expect(tree.root.findByType(FlatList).props.data.map((article: DiscoveryItem) => article.id)).toEqual(['50']);
  act(() => tree.unmount());
});
