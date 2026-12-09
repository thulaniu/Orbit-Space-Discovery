/**
 * Personal Photos Tests
 * Test photo add, remove and persistence
 */

import favoritesReducer, { addFavorite, addPhotoToFavorite, removePhotoFromFavorite, removeFavorite } from '../../app/slices/favoritesSlice';
import { FavoritesState, Favorite } from '../../types';

describe('Personal Photos - Redux Integration', () => {
  let initialState: FavoritesState;

  beforeEach(() => {
    initialState = {
      items: [],
      isLoading: false,
      error: null,
    };
  });

  describe('addPhotoToFavorite', () => {
    it('should add a photo to a favorite without photos', () => {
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

      const photoUrl = 'file:///storage/emulated/0/DCIM/IMG_001.jpg';
      const addPhotoAction = addPhotoToFavorite({
        favoriteId: '1',
        photoUrl,
      });

      state = favoritesReducer(state, addPhotoAction);

      expect(state.items[0].photoUrls).toHaveLength(1);
      expect(state.items[0].photoUrls![0]).toBe(photoUrl);
    });

    it('should add a photo to a favorite with existing photos', () => {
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
        photoUrls: ['file:///storage/emulated/0/DCIM/IMG_001.jpg'],
      };

      let state = favoritesReducer(initialState, addFavorite({ favorite: mockFavorite }));

      const photoUrl2 = 'file:///storage/emulated/0/DCIM/IMG_002.jpg';
      const addPhotoAction = addPhotoToFavorite({
        favoriteId: '1',
        photoUrl: photoUrl2,
      });

      state = favoritesReducer(state, addPhotoAction);

      expect(state.items[0].photoUrls).toHaveLength(2);
      expect(state.items[0].photoUrls).toContain('file:///storage/emulated/0/DCIM/IMG_001.jpg');
      expect(state.items[0].photoUrls).toContain(photoUrl2);
    });

    it('should not add duplicate photos', () => {
      const photoUrl = 'file:///storage/emulated/0/DCIM/IMG_001.jpg';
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
        photoUrls: [photoUrl],
      };

      let state = favoritesReducer(initialState, addFavorite({ favorite: mockFavorite }));

      const addPhotoAction = addPhotoToFavorite({
        favoriteId: '1',
        photoUrl,
      });

      state = favoritesReducer(state, addPhotoAction);

      expect(state.items[0].photoUrls).toHaveLength(1);
      expect(state.items[0].photoUrls![0]).toBe(photoUrl);
    });

    it('should not throw error when favorite is not found', () => {
      const addPhotoAction = addPhotoToFavorite({
        favoriteId: 'nonexistent',
        photoUrl: 'file:///path/to/photo.jpg',
      });

      expect(() => {
        favoritesReducer(initialState, addPhotoAction);
      }).not.toThrow();
    });
  });

  describe('removePhotoFromFavorite', () => {
    it('should remove a photo from favorite', () => {
      const photoUrl1 = 'file:///storage/emulated/0/DCIM/IMG_001.jpg';
      const photoUrl2 = 'file:///storage/emulated/0/DCIM/IMG_002.jpg';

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
        photoUrls: [photoUrl1, photoUrl2],
      };

      let state = favoritesReducer(initialState, addFavorite({ favorite: mockFavorite }));

      const removePhotoAction = removePhotoFromFavorite({
        favoriteId: '1',
        photoUrl: photoUrl1,
      });

      state = favoritesReducer(state, removePhotoAction);

      expect(state.items[0].photoUrls).toHaveLength(1);
      expect(state.items[0].photoUrls![0]).toBe(photoUrl2);
      expect(state.items[0].photoUrls).not.toContain(photoUrl1);
    });

    it('should remove all photos when last one is deleted', () => {
      const photoUrl = 'file:///storage/emulated/0/DCIM/IMG_001.jpg';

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
        photoUrls: [photoUrl],
      };

      let state = favoritesReducer(initialState, addFavorite({ favorite: mockFavorite }));

      const removePhotoAction = removePhotoFromFavorite({
        favoriteId: '1',
        photoUrl,
      });

      state = favoritesReducer(state, removePhotoAction);

      expect(state.items[0].photoUrls).toHaveLength(0);
    });

    it('should not throw error when removing non-existent photo', () => {
      const photoUrl = 'file:///storage/emulated/0/DCIM/IMG_001.jpg';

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
        photoUrls: [photoUrl],
      };

      let state = favoritesReducer(initialState, addFavorite({ favorite: mockFavorite }));

      const removePhotoAction = removePhotoFromFavorite({
        favoriteId: '1',
        photoUrl: 'file:///storage/emulated/0/DCIM/IMG_999.jpg',
      });

      expect(() => {
        favoritesReducer(state, removePhotoAction);
      }).not.toThrow();
    });

    it('should not throw error when favorite is not found', () => {
      const removePhotoAction = removePhotoFromFavorite({
        favoriteId: 'nonexistent',
        photoUrl: 'file:///path/to/photo.jpg',
      });

      expect(() => {
        favoritesReducer(initialState, removePhotoAction);
      }).not.toThrow();
    });
  });

  describe('Multiple photos', () => {
    it('should handle adding multiple photos sequentially', () => {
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

      const photoUrls = [
        'file:///storage/emulated/0/DCIM/IMG_001.jpg',
        'file:///storage/emulated/0/DCIM/IMG_002.jpg',
        'file:///storage/emulated/0/DCIM/IMG_003.jpg',
      ];

      photoUrls.forEach((photoUrl) => {
        const action = addPhotoToFavorite({ favoriteId: '1', photoUrl });
        state = favoritesReducer(state, action);
      });

      expect(state.items[0].photoUrls).toHaveLength(3);
      expect(state.items[0].photoUrls).toEqual(photoUrls);
    });

    it('should handle adding and removing photos in mixed order', () => {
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

      const photo1 = 'file:///storage/emulated/0/DCIM/IMG_001.jpg';
      const photo2 = 'file:///storage/emulated/0/DCIM/IMG_002.jpg';
      const photo3 = 'file:///storage/emulated/0/DCIM/IMG_003.jpg';

      // Add photos
      state = favoritesReducer(state, addPhotoToFavorite({ favoriteId: '1', photoUrl: photo1 }));
      state = favoritesReducer(state, addPhotoToFavorite({ favoriteId: '1', photoUrl: photo2 }));
      state = favoritesReducer(state, addPhotoToFavorite({ favoriteId: '1', photoUrl: photo3 }));

      expect(state.items[0].photoUrls).toHaveLength(3);

      // Remove middle photo
      state = favoritesReducer(state, removePhotoFromFavorite({ favoriteId: '1', photoUrl: photo2 }));

      expect(state.items[0].photoUrls).toHaveLength(2);
      expect(state.items[0].photoUrls).toEqual([photo1, photo3]);

      // Add another photo
      const photo4 = 'file:///storage/emulated/0/DCIM/IMG_004.jpg';
      state = favoritesReducer(state, addPhotoToFavorite({ favoriteId: '1', photoUrl: photo4 }));

      expect(state.items[0].photoUrls).toHaveLength(3);
      expect(state.items[0].photoUrls).toEqual([photo1, photo3, photo4]);
    });
  });

  describe('Photos do not affect notes', () => {
    it('should preserve notes when adding/removing photos', () => {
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

      const photoUrl = 'file:///storage/emulated/0/DCIM/IMG_001.jpg';
      state = favoritesReducer(state, addPhotoToFavorite({ favoriteId: '1', photoUrl }));

      expect(state.items[0].note).toBe('Important note');
      expect(state.items[0].photoUrls).toHaveLength(1);

      state = favoritesReducer(state, removePhotoFromFavorite({ favoriteId: '1', photoUrl }));

      expect(state.items[0].note).toBe('Important note');
      expect(state.items[0].photoUrls).toHaveLength(0);
    });
  });

  describe('Photo URLs with different formats', () => {
    it('should handle various photo URL formats', () => {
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

      const urls = [
        'file:///storage/emulated/0/DCIM/IMG_001.jpg', // Android file
        'file:///var/mobile/Containers/Data/IMG_002.jpg', // iOS file
        'content://media/external/images/media/IMG_003.jpg', // Android content
      ];

      urls.forEach((url) => {
        state = favoritesReducer(state, addPhotoToFavorite({ favoriteId: '1', photoUrl: url }));
      });

      expect(state.items[0].photoUrls).toHaveLength(3);
      expect(state.items[0].photoUrls).toEqual(urls);
    });
  });

  describe('Photo deletion via removeFavorite', () => {
    it('should remove favorite with all its photos', () => {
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
        photoUrls: [
          'file:///storage/emulated/0/DCIM/IMG_001.jpg',
          'file:///storage/emulated/0/DCIM/IMG_002.jpg',
        ],
      };

      let state = favoritesReducer(initialState, addFavorite({ favorite: mockFavorite }));
      expect(state.items).toHaveLength(1);
      expect(state.items[0].photoUrls).toHaveLength(2);

      state = favoritesReducer(state, removeFavorite('1'));

      expect(state.items).toHaveLength(0);
    });
  });
});
