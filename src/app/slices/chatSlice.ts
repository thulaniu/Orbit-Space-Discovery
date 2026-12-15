/**
 * Chat reducer - Manages Orbit AI chatbot messages
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ChatState, ChatMessage } from '../../types';
import { logout } from './authSlice';

const initialState: ChatState = {
  messages: [],
  isLoading: false,
  error: null,
  context: null,
};

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    // Add message to conversation
    addMessage: (state, action: PayloadAction<ChatMessage>) => {
      state.messages.push(action.payload);
    },

    // Set loading state
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },

    // Set error
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },

    // Clear conversation
    clearMessages: (state) => {
      state.messages = [];
      state.error = null;
    },
    setContext: (state, action: PayloadAction<ChatState['context']>) => {
      state.context = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(logout, () => initialState);
  },
});

export const { addMessage, setLoading, setError, clearMessages, setContext } = chatSlice.actions;

export default chatSlice.reducer;
