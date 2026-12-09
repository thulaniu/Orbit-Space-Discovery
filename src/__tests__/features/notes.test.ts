/**
 * Personal Notes Tests
 * Test note add, update, delete and persistence
 */

import favoritesReducer, { addFavorite, updateFavoriteNote, removeFavorite } from '../../app/slices/favoritesSlice';
import { FavoritesState, Favorite } from '../../types';

describe('Personal Notes - Redux Integration', () => {
  let initialState: FavoritesState;

  beforeEach(() => {
    initialState = {
      items: [],
      isLoading: false,
      error: null,
    };
  });

  describe('addFavoriteNote', () => {
    it('should add a favorite with a note', () => {
      const mockFavorite: Favorite = {
        id: '1',
        title: 'Test Discovery',
        summary: 'A test discovery',
        imageUrl: 'http://example.com/image.jpg',
        source: 'nasa-apod',
        url: 'http://example.com',
        publishedAt: '2024-01-01',
        credit: 'Test',
        savedAt: '2024-01-01T00:00:00Z',
        note: 'This is my personal note',
      };

      const action = addFavorite({ favorite: mockFavorite });
      const newState = favoritesReducer(initialState, action);

      expect(newState.items).toHaveLength(1);
      expect(newState.items[0].note).toBe('This is my personal note');
      expect(newState.items[0].id).toBe('1');
    });

    it('should add a favorite without a note initially', () => {
      const mockFavorite: Favorite = {
        id: '1',
        title: 'Test Discovery',
        summary: 'A test discovery',
        imageUrl: 'http://example.com/image.jpg',
        source: 'nasa-apod',
        url: 'http://example.com',
        publishedAt: '2024-01-01',
        credit: 'Test',
        savedAt: '2024-01-01T00:00:00Z',
      };

      const action = addFavorite({ favorite: mockFavorite });
      const newState = favoritesReducer(initialState, action);

      expect(newState.items).toHaveLength(1);
      expect(newState.items[0].note).toBeUndefined();
    });
  });

  describe('updateFavoriteNote', () => {
    it('should update an existing favorite note', () => {
      const mockFavorite: Favorite = {
        id: '1',
        title: 'Test Discovery',
        summary: 'A test discovery',
        imageUrl: 'http://example.com/image.jpg',
        source: 'nasa-apod',
        url: 'http://example.com',
        publishedAt: '2024-01-01',
        credit: 'Test',
        savedAt: '2024-01-01T00:00:00Z',
        note: 'Original note',
      };

      let state = favoritesReducer(initialState, addFavorite({ favorite: mockFavorite }));

      const updateAction = updateFavoriteNote({
        favoriteId: '1',
        note: 'Updated note content',
      });

      state = favoritesReducer(state, updateAction);

      expect(state.items[0].note).toBe('Updated note content');
      expect(state.items[0].id).toBe('1');
    });

    it('should add a note to a favorite that did not have one', () => {
      const mockFavorite: Favorite = {
        id: '1',
        title: 'Test Discovery',
        summary: 'A test discovery',
        imageUrl: 'http://example.com/image.jpg',
        source: 'nasa-apod',
        url: 'http://example.com',
        publishedAt: '2024-01-01',
        credit: 'Test',
        savedAt: '2024-01-01T00:00:00Z',
      };

      let state = favoritesReducer(initialState, addFavorite({ favorite: mockFavorite }));

      const updateAction = updateFavoriteNote({
        favoriteId: '1',
        note: 'New note',
      });

      state = favoritesReducer(state, updateAction);

      expect(state.items[0].note).toBe('New note');
    });

    it('should clear a note when empty string is provided', () => {
      const mockFavorite: Favorite = {
        id: '1',
        title: 'Test Discovery',
        summary: 'A test discovery',
        imageUrl: 'http://example.com/image.jpg',
        source: 'nasa-apod',
        url: 'http://example.com',
        publishedAt: '2024-01-01',
        credit: 'Test',
        savedAt: '2024-01-01T00:00:00Z',
        note: 'Original note',
      };

      let state = favoritesReducer(initialState, addFavorite({ favorite: mockFavorite }));

      const updateAction = updateFavoriteNote({
        favoriteId: '1',
        note: '',
      });

      state = favoritesReducer(state, updateAction);

      expect(state.items[0].note).toBe('');
    });

    it('should not affect other properties when updating note', () => {
      const mockFavorite: Favorite = {
        id: '1',
        title: 'Test Discovery',
        summary: 'A test discovery',
        imageUrl: 'http://example.com/image.jpg',
        source: 'nasa-apod',
        url: 'http://example.com',
        publishedAt: '2024-01-01',
        credit: 'Test',
        savedAt: '2024-01-01T00:00:00Z',
        photoUrls: ['http://example.com/photo1.jpg'],
      };

      let state = favoritesReducer(initialState, addFavorite({ favorite: mockFavorite }));

      const updateAction = updateFavoriteNote({
        favoriteId: '1',
        note: 'New note',
      });

      state = favoritesReducer(state, updateAction);

      expect(state.items[0].note).toBe('New note');
      expect(state.items[0].photoUrls).toEqual(['http://example.com/photo1.jpg']);
      expect(state.items[0].title).toBe('Test Discovery');
    });

    it('should not throw error when favorite is not found', () => {
      const updateAction = updateFavoriteNote({
        favoriteId: 'nonexistent',
        note: 'Some note',
      });

      expect(() => {
        favoritesReducer(initialState, updateAction);
      }).not.toThrow();
    });
  });

  describe('Multiple notes in favorites', () => {
    it('should handle multiple favorites with different notes', () => {
      const fav1: Favorite = {
        id: '1',
        title: 'Discovery 1',
        summary: 'Summary 1',
        imageUrl: 'http://example.com/1.jpg',
        source: 'nasa-apod',
        url: 'http://example.com/1',
        publishedAt: '2024-01-01',
        credit: 'Credit 1',
        savedAt: '2024-01-01T00:00:00Z',
        note: 'Note 1',
        photoUrls: [],
      };

      const fav2: Favorite = {
        id: '2',
        title: 'Discovery 2',
        summary: 'Summary 2',
        imageUrl: 'http://example.com/2.jpg',
        source: 'spaceflight-news',
        url: 'http://example.com/2',
        publishedAt: '2024-01-02',
        credit: 'Credit 2',
        savedAt: '2024-01-02T00:00:00Z',
        note: 'Note 2',
        photoUrls: [],
      };

      let state = favoritesReducer(initialState, addFavorite({ favorite: fav1 }));
      state = favoritesReducer(state, addFavorite({ favorite: fav2 }));

      const updateAction = updateFavoriteNote({
        favoriteId: '1',
        note: 'Updated Note 1',
      });

      state = favoritesReducer(state, updateAction);

      expect(state.items).toHaveLength(2);
      expect(state.items[0].note).toBe('Updated Note 1');
      expect(state.items[1].note).toBe('Note 2');
    });
  });

  describe('Note with special characters and edge cases', () => {
    it('should handle notes with special characters', () => {
      const mockFavorite: Favorite = {
        id: '1',
        title: 'Test Discovery',
        summary: 'A test discovery',
        imageUrl: 'http://example.com/image.jpg',
        source: 'nasa-apod',
        url: 'http://example.com',
        publishedAt: '2024-01-01',
        credit: 'Test',
        savedAt: '2024-01-01T00:00:00Z',
      };

      let state = favoritesReducer(initialState, addFavorite({ favorite: mockFavorite }));

      const specialNote = 'Note with 🚀 emoji and "quoted" text\nMultiline\n@mentions #hashtags';

      const updateAction = updateFavoriteNote({
        favoriteId: '1',
        note: specialNote,
      });

      state = favoritesReducer(state, updateAction);

      expect(state.items[0].note).toBe(specialNote);
    });

    it('should handle very long notes', () => {
      const mockFavorite: Favorite = {
        id: '1',
        title: 'Test Discovery',
        summary: 'A test discovery',
        imageUrl: 'http://example.com/image.jpg',
        source: 'nasa-apod',
        url: 'http://example.com',
        publishedAt: '2024-01-01',
        credit: 'Test',
        savedAt: '2024-01-01T00:00:00Z',
      };

      let state = favoritesReducer(initialState, addFavorite({ favorite: mockFavorite }));

      const longNote = 'A'.repeat(500); // 500 characters

      const updateAction = updateFavoriteNote({
        favoriteId: '1',
        note: longNote,
      });

      state = favoritesReducer(state, updateAction);

      expect(state.items[0].note).toBe(longNote);
      expect(state.items[0].note!.length).toBe(500);
    });
  });

  describe('Note deletion via removeFavorite', () => {
    it('should remove favorite with its note', () => {
      const mockFavorite: Favorite = {
        id: '1',
        title: 'Test Discovery',
        summary: 'A test discovery',
        imageUrl: 'http://example.com/image.jpg',
        source: 'nasa-apod',
        url: 'http://example.com',
        publishedAt: '2024-01-01',
        credit: 'Test',
        savedAt: '2024-01-01T00:00:00Z',
        note: 'Important note',
      };

      let state = favoritesReducer(initialState, addFavorite({ favorite: mockFavorite }));
      expect(state.items).toHaveLength(1);

      state = favoritesReducer(state, removeFavorite('1'));

      expect(state.items).toHaveLength(0);
    });
  });
});
