/**
 * Preferences reducer - Manages theme, language, and UI preferences
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { PreferencesState } from '../../types';

const initialState: PreferencesState = {
  theme: 'light',
  language: 'en',
};

const preferencesSlice = createSlice({
  name: 'preferences',
  initialState,
  reducers: {
    setTheme: (state, action: PayloadAction<'light' | 'dark'>) => {
      state.theme = action.payload;
    },

    setLanguage: (state, action: PayloadAction<'en' | 'es' | 'fr'>) => {
      state.language = action.payload;
    },

    // Hydrate preferences from storage
    setPreferences: (state, action: PayloadAction<PreferencesState>) => {
      return action.payload;
    },
  },
});

export const { setTheme, setLanguage, setPreferences } = preferencesSlice.actions;

export default preferencesSlice.reducer;
