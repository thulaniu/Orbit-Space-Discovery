/**
 * Favorites Redux slice tests
 * Tests adding, removing, and persisting favorites
 */

import favoritesReducer, {
  addFavorite,
  removeFavorite,
  updateFavoriteNote,
  setFavorites,
  addPhotoToFavorite,
  removePhotoFromFavorite,
  FavoritesState,
} from '../../app/slices/favoritesSlice';
import { Favorite } from '../../types';

const mockFavorite: Favorite = {
  id: 'apod-2024-01-15',
  source: 'nasa-apod',
  title: 'Galaxy Formation',
  summary: 'A detailed look at galaxy formation',
  imageUrl: 'https://apod.nasa.gov/apod/image/2024/galaxy.jpg',
  publishedAt: '2024-01-15',
  url: 'https://apod.nasa.gov/',
  credit: 'NASA',
  savedAt: '2024-01-16T10:00:00Z',
  note: undefined,
  photoUrls: [],
};

describe('favoritesSlice', () => {
  const initialState: FavoritesState = { items: [], isLoading: false, error: null };

  describe('addFavorite', () => {
    it('should add a favorite to empty list', () => {
      const state = favoritesReducer(initialState, addFavorite({ favorite: mockFavorite }));
      expect(state.items).toHaveLength(1);
      expect(state.items[0].id).toBe(mockFavorite.id);
      expect(state.items[0].title).toBe('Galaxy Formation');
      // Note: savedAt will be set to current time, not the mock value
      expect(state.items[0].photoUrls).toEqual([]);
    });

    it('should not add duplicate favorites', () => {
      let state = favoritesReducer(initialState, addFavorite({ favorite: mockFavorite }));
      state = favoritesReducer(state, addFavorite({ favorite: mockFavorite }));
      expect(state.items).toHaveLength(1);
    });

    it('should add multiple different favorites', () => {
      const mockFavorite2: Favorite = {
        ...mockFavorite,
        id: 'article-2024-01-16',
        title: 'Space Launch',
      };

      let state = favoritesReducer(initialState, addFavorite({ favorite: mockFavorite }));
      state = favoritesReducer(state, addFavorite({ favorite: mockFavorite2 }));
      expect(state.items).toHaveLength(2);
    });

    it('should add note when provided during add', () => {
      const state = favoritesReducer(
        initialState,
        addFavorite({ favorite: mockFavorite, note: 'Great discovery!' })
      );
      expect(state.items[0].note).toBe('Great discovery!');
    });
  });

  describe('removeFavorite', () => {
    it('should remove a favorite by id', () => {
      let state = favoritesReducer(initialState, addFavorite({ favorite: mockFavorite }));
      expect(state.items).toHaveLength(1);

      state = favoritesReducer(state, removeFavorite(mockFavorite.id));
      expect(state.items).toHaveLength(0);
    });

    it('should not error when removing non-existent favorite', () => {
      const state = favoritesReducer(initialState, removeFavorite('non-existent-id'));
      expect(state.items).toHaveLength(0);
    });
  });

  describe('updateFavoriteNote', () => {
    it('should add a note to a favorite', () => {
      let state = favoritesReducer(initialState, addFavorite({ favorite: mockFavorite }));
      const note = 'This is a great discovery!';

      state = favoritesReducer(
        state,
        updateFavoriteNote({ favoriteId: mockFavorite.id, note })
      );

      expect(state.items[0].note).toBe(note);
    });

    it('should update existing note', () => {
      let state = favoritesReducer(initialState, addFavorite({ favorite: mockFavorite }));
      
      state = favoritesReducer(
        state,
        updateFavoriteNote({ favoriteId: mockFavorite.id, note: 'First note' })
      );
      state = favoritesReducer(
        state,
        updateFavoriteNote({ favoriteId: mockFavorite.id, note: 'Updated note' })
      );

      expect(state.items[0].note).toBe('Updated note');
    });
  });

  describe('setFavorites', () => {
    it('should replace all favorites', () => {
      let state = favoritesReducer(initialState, addFavorite({ favorite: mockFavorite }));
      const newFavorites: Favorite[] = [
        { ...mockFavorite, id: 'new-1' },
        { ...mockFavorite, id: 'new-2' },
      ];

      state = favoritesReducer(state, setFavorites(newFavorites));
      expect(state.items).toHaveLength(2);
      expect(state.items[0].id).toBe('new-1');
      expect(state.items[1].id).toBe('new-2');
    });
  });

  describe('addPhotoToFavorite', () => {
    it('should add photo URL to a favorite', () => {
      let state = favoritesReducer(initialState, addFavorite({ favorite: mockFavorite }));
      const photoUrl = 'file:///storage/emulated/0/Pictures/photo.jpg';

      state = favoritesReducer(
        state,
        addPhotoToFavorite({ favoriteId: mockFavorite.id, photoUrl })
      );

      expect(state.items[0].photoUrls).toContain(photoUrl);
    });

    it('should add multiple photos', () => {
      let state = favoritesReducer(initialState, addFavorite({ favorite: mockFavorite }));
      
      state = favoritesReducer(
        state,
        addPhotoToFavorite({ favoriteId: mockFavorite.id, photoUrl: 'photo1.jpg' })
      );
      state = favoritesReducer(
        state,
        addPhotoToFavorite({ favoriteId: mockFavorite.id, photoUrl: 'photo2.jpg' })
      );

      expect(state.items[0].photoUrls).toHaveLength(2);
    });
  });

  describe('removePhotoFromFavorite', () => {
    it('should remove a photo from favorite', () => {
      let state = favoritesReducer(initialState, addFavorite({ favorite: mockFavorite }));
      
      state = favoritesReducer(
        state,
        addPhotoToFavorite({ favoriteId: mockFavorite.id, photoUrl: 'photo1.jpg' })
      );
      expect(state.items[0].photoUrls).toHaveLength(1);

      state = favoritesReducer(
        state,
        removePhotoFromFavorite({ favoriteId: mockFavorite.id, photoUrl: 'photo1.jpg' })
      );
      expect(state.items[0].photoUrls).toHaveLength(0);
    });
  });
});

