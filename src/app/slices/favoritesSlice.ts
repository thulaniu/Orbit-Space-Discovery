/**
 * Favorites reducer - Manages user's saved favorites with notes & photos
 * Persisted to AsyncStorage
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { FavoritesState, Favorite } from '../../types';

export type { FavoritesState };

const initialState: FavoritesState = {
  items: [],
  isLoading: false,
  error: null,
};

const favoritesSlice = createSlice({
  name: 'favorites',
  initialState,
  reducers: {
    // Hydrate from AsyncStorage (called on app launch)
    setFavorites: (state, action: PayloadAction<Favorite[]>) => {
      state.items = action.payload;
      state.error = null;
    },

    // Add new favorite with optional note & photos
    addFavorite: (
      state,
      action: PayloadAction<{ favorite: Favorite; note?: string; photoUrls?: string[] }>
    ) => {
      const existing = state.items.find((f) => f.id === action.payload.favorite.id);
      if (!existing) {
        const favorite: Favorite = {
          ...action.payload.favorite,
          note: action.payload.note ?? action.payload.favorite.note,
          photoUrls: action.payload.photoUrls ?? action.payload.favorite.photoUrls ?? [],
          savedAt: new Date().toISOString(),
        };
        state.items.push(favorite);
      }
    },

    // Remove favorite
    removeFavorite: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((f) => f.id !== action.payload);
    },

    // Update note for favorite
    updateFavoriteNote: (
      state,
      action: PayloadAction<{ favoriteId: string; note: string }>
    ) => {
      const favorite = state.items.find((f) => f.id === action.payload.favoriteId);
      if (favorite) {
        favorite.note = action.payload.note;
      }
    },

    // Add photo to favorite (twist feature)
    addPhotoToFavorite: (
      state,
      action: PayloadAction<{ favoriteId: string; photoUrl: string }>
    ) => {
      const favorite = state.items.find((f) => f.id === action.payload.favoriteId);
      if (favorite) {
        if (!favorite.photoUrls) {
          favorite.photoUrls = [];
        }
        if (!favorite.photoUrls.includes(action.payload.photoUrl)) {
          favorite.photoUrls.push(action.payload.photoUrl);
        }
      }
    },

    // Remove photo from favorite (twist feature)
    removePhotoFromFavorite: (
      state,
      action: PayloadAction<{ favoriteId: string; photoUrl: string }>
    ) => {
      const favorite = state.items.find((f) => f.id === action.payload.favoriteId);
      if (favorite && favorite.photoUrls) {
        favorite.photoUrls = favorite.photoUrls.filter((url) => url !== action.payload.photoUrl);
      }
    },

    // Set loading state
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },

    // Set error
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
});

export const {
  setFavorites,
  addFavorite,
  removeFavorite,
  updateFavoriteNote,
  addPhotoToFavorite,
  removePhotoFromFavorite,
  setLoading,
  setError,
} = favoritesSlice.actions;

export default favoritesSlice.reducer;
