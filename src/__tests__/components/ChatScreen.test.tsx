import React from 'react';
import { Text } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import chatReducer, { setContext } from '../../app/slices/chatSlice';
import { logout } from '../../app/slices/authSlice';
import { ChatScreen } from '../../features/chat/screens/ChatScreen';

jest.mock('react-native-safe-area-context', () => ({ SafeAreaView: require('react-native').View }));

it('sends an offline demo question, displays its answer, and clears the conversation', async () => {
  const store = configureStore({ reducer: { chat: chatReducer } });
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  act(() => { renderer = ReactTestRenderer.create(<Provider store={store}><ChatScreen /></Provider>); });
  if (!renderer) throw new Error('Chat did not render');
  const tree = renderer;
  await act(async () => tree.root.findByProps({ accessibilityLabel: 'What is a black hole?' }).props.onPress());
  expect(store.getState().chat.messages.map((item) => item.role)).toEqual(['user', 'assistant']);
  expect(tree.root.findAllByType(Text).some((item) => item.props.children === 'Offline demo: prepared responses, not live AI.')).toBe(true);
  expect(store.getState().chat.messages[1].content).toContain('event horizon');
  act(() => tree.root.findByProps({ accessibilityLabel: 'Clear conversation' }).props.onPress());
  expect(store.getState().chat.messages).toEqual([]);
  act(() => tree.unmount());
});

it('allows selected discovery context to be removed', () => {
  const store = configureStore({ reducer: { chat: chatReducer } });
  act(() => { store.dispatch(setContext({ title: 'Mission', summary: 'Launch', source: 'spaceflight-news', publishedAt: '2026-01-01' })); });
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  act(() => { renderer = ReactTestRenderer.create(<Provider store={store}><ChatScreen /></Provider>); });
  if (!renderer) throw new Error('Chat did not render');
  act(() => renderer?.root.findByProps({ accessibilityLabel: 'Remove discovery context' }).props.onPress());
  expect(store.getState().chat.context).toBeNull();
  act(() => { store.dispatch(setContext({ title: 'Mission', summary: 'Launch', source: 'spaceflight-news', publishedAt: '2026-01-01' })); });
  act(() => { store.dispatch(logout()); });
  expect(store.getState().chat.context).toBeNull();
  act(() => renderer?.unmount());
});
