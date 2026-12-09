/**
 * Redux store configuration
 */

import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import favoritesReducer from './slices/favoritesSlice';
import chatReducer from './slices/chatSlice';
import preferencesReducer from './slices/preferencesSlice';
import { nasaApi } from '../services/api/nasaApi';
import { spaceflightNewsApi } from '../services/api/spaceflightNewsApi';

export const store = configureStore({
  reducer: {
    // Synchronous slices
    auth: authReducer,
    favorites: favoritesReducer,
    chat: chatReducer,
    preferences: preferencesReducer,

    // RTK Query APIs
    [nasaApi.reducerPath]: nasaApi.reducer,
    [spaceflightNewsApi.reducerPath]: spaceflightNewsApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .concat(nasaApi.middleware)
      .concat(spaceflightNewsApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
