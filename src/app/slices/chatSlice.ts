/**
 * Chat reducer - Manages Orbit AI chatbot messages
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ChatState, ChatMessage } from '../../types';

const initialState: ChatState = {
  messages: [],
  isLoading: false,
  error: null,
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
  },
});

export const { addMessage, setLoading, setError, clearMessages } = chatSlice.actions;

export default chatSlice.reducer;
