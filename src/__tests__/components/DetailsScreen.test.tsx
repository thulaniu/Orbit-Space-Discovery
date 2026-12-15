import React from 'react';
import { Alert, Text } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { DetailsScreen } from '../../features/discovery/screens/DetailsScreen';
import { NoteEditor } from '../../components/NoteEditor';
import { PhotoGallery } from '../../components/PhotoGallery';
import { PhotoAttachmentButton } from '../../components/PhotoAttachmentButton';
import { DiscoveryItem, Favorite } from '../../types';

const mockDispatch = jest.fn();
const mockNasa = jest.fn();
const mockNews = jest.fn();
let mockFavorites: Favorite[] = [];
jest.mock('react-native-safe-area-context', () => ({ SafeAreaView: require('react-native').View }));
jest.mock('react-native-feather', () => ({
  AlertCircle: 'AlertCircle', ArrowLeft: 'ArrowLeft', Edit3: 'Edit3', ExternalLink: 'ExternalLink',
  Heart: 'Heart', Image: 'Image', Share2: 'Share2',
}));
jest.mock('react-redux', () => ({
  useDispatch: () => mockDispatch,
  useSelector: (selector: (state: object) => unknown) => selector({ favorites: { items: mockFavorites } }),
}));
jest.mock('../../services/api/nasaApi', () => ({ useGetApodQuery: (args: object, options: object) => mockNasa(args, options) }));
jest.mock('../../services/api/spaceflightNewsApi', () => ({ useGetArticleQuery: (id: string, options: object) => mockNews(id, options) }));
jest.mock('../../components/NoteEditor', () => ({ NoteEditor: () => null, MAX_NOTE_LENGTH: 500 }));
jest.mock('../../components/PhotoGallery', () => ({ PhotoGallery: () => null }));
jest.mock('../../components/PhotoAttachmentButton', () => ({ PhotoAttachmentButton: () => null }));

const article: DiscoveryItem = {
  id: '41415', source: 'spaceflight-news', title: 'Space discovery',
  summary: '<p>Explore &amp; learn</p>', publishedAt: '2026-12-01',
  imageUrl: 'https://example.org/image.jpg', url: 'https://example.org/article',
};
const mockNavigate = jest.fn();
const navigate = { goBack: jest.fn(), getParent: () => ({ navigate: mockNavigate }) } as unknown as React.ComponentProps<typeof DetailsScreen>['navigation'];
const route = { key: 'details', name: 'DetailsScreen', params: { itemId: article.id, source: article.source } } as React.ComponentProps<typeof DetailsScreen>['route'];

beforeEach(() => {
  jest.clearAllMocks();
  mockFavorites = [];
  mockNasa.mockReturnValue({ isLoading: false, isFetching: false, refetch: jest.fn() });
  mockNews.mockReturnValue({ currentData: article, isLoading: false, isFetching: false, refetch: jest.fn() });
});

it('fetches the requested article by ID and shows readable details', () => {
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  act(() => { renderer = ReactTestRenderer.create(<DetailsScreen navigation={navigate} route={route} />); });
  if (!renderer) throw new Error('Details did not render');
  const tree = renderer;
  expect(mockNews).toHaveBeenCalledWith(article.id, { skip: false });
  expect(tree.root.findAllByType(Text).some((text) => text.props.children === 'Explore & learn')).toBe(true);
  act(() => tree.root.findByProps({ accessibilityLabel: 'Ask Orbit AI about this' }).props.onPress());
  expect(mockDispatch).toHaveBeenCalledWith(expect.objectContaining({
    type: 'chat/setContext', payload: expect.objectContaining({ title: article.title, summary: 'Explore & learn' }),
  }));
  expect(mockNavigate).toHaveBeenCalledWith('ChatStack');
  act(() => tree.root.findByProps({ accessibilityLabel: 'Add to favorites' }).props.onPress());
  expect(mockDispatch).toHaveBeenCalledWith(expect.objectContaining({
    type: 'favorites/addFavorite', payload: expect.objectContaining({ favorite: expect.objectContaining({ id: article.id }) }),
  }));
  act(() => tree.unmount());
});

it('edits notes and attaches or removes photos for a saved discovery', () => {
  mockFavorites = [{ ...article, savedAt: '2026-12-01', note: 'My note', photoUrls: ['file://photo'] }];
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  act(() => { renderer = ReactTestRenderer.create(<DetailsScreen navigation={navigate} route={route} />); });
  if (!renderer) throw new Error('Details did not render');
  const tree = renderer;
  act(() => tree.root.findByProps({ accessibilityLabel: 'Edit note' }).props.onPress());
  expect(tree.root.findByType(NoteEditor).props.initialNote).toBe('My note');
  act(() => tree.root.findByType(NoteEditor).props.onSave('Updated note'));
  act(() => tree.root.findByType(PhotoAttachmentButton).props.onPhotoSelected('file://new'));
  act(() => tree.root.findByType(PhotoGallery).props.onRemovePhoto('file://photo'));
  expect(mockDispatch.mock.calls.map(([action]) => action.type)).toEqual([
    'favorites/updateFavoriteNote', 'favorites/addPhotoToFavorite', 'favorites/removePhotoFromFavorite',
  ]);
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  act(() => tree.root.findByProps({ accessibilityLabel: 'Remove from favorites' }).props.onPress());
  expect(alert).toHaveBeenCalledWith('Remove favorite?', expect.any(String), expect.any(Array));
  alert.mockRestore();
  act(() => tree.unmount());
});

it('shows a retry for an article request error', () => {
  const refetch = jest.fn();
  mockNews.mockReturnValue({ isLoading: false, isFetching: false, isError: true, refetch });
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  act(() => { renderer = ReactTestRenderer.create(<DetailsScreen navigation={navigate} route={route} />); });
  if (!renderer) throw new Error('Details did not render');
  const tree = renderer;
  act(() => tree.root.findByProps({ accessibilityLabel: 'Try again' }).props.onPress());
  expect(refetch).toHaveBeenCalledTimes(1);
  act(() => tree.unmount());
});
