import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, ScrollViewInstance, StyleSheet,
  Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { addMessage, clearMessages, setContext, setError, setLoading } from '../../../app/slices/chatSlice';
import { getDemoReply } from '../../../services/api/chatDemo';
import { theme } from '../../../theme';
import { ChatMessage } from '../../../types';

const suggestions = ['What is a black hole?', 'How does a lunar eclipse happen?', 'How are stars and planets different?'];

export const ChatScreen = () => {
  const dispatch = useAppDispatch();
  const { messages, context, isLoading, error } = useAppSelector((state) => state.chat);
  const [input, setInput] = useState('');
  const [lastQuestion, setLastQuestion] = useState('');
  const scroll = useRef<ScrollViewInstance>(null);
  const request = useRef(0);

  useEffect(() => () => { request.current += 1; }, []);

  const ask = async (value: string, retry = false) => {
    const question = value.trim();
    if (!question || isLoading) return;
    const id = ++request.current;
    const message: ChatMessage = {
      id: `${Date.now()}-${Math.random()}`, role: 'user', content: question, timestamp: new Date().toISOString(),
    };
    if (!retry) dispatch(addMessage(message));
    setInput('');
    setLastQuestion(question);
    dispatch(setError(null));
    dispatch(setLoading(true));
    try {
      const answer = await getDemoReply(question, context, messages);
      if (request.current === id) {
        dispatch(addMessage({
          id: `${Date.now()}-${Math.random()}`, role: 'assistant', content: answer, timestamp: new Date().toISOString(),
        }));
      }
    } catch (reason) {
      console.error('[Chat] Demo response failed:', reason);
      if (request.current === id) dispatch(setError('Could not generate the demo response. Please retry.'));
    } finally {
      if (request.current === id) dispatch(setLoading(false));
    }
  };

  const clear = () => {
    request.current += 1;
    dispatch(clearMessages());
    dispatch(setLoading(false));
    setLastQuestion('');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={styles.header}>
          <Text style={styles.title}>Orbit AI</Text>
          <TouchableOpacity onPress={clear} accessibilityRole="button" accessibilityLabel="Clear conversation" style={styles.action}>
            <Text style={styles.link}>Clear</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.notice}>Offline demo: prepared responses, not live AI.</Text>
        {context && (
          <View style={styles.context}>
            <Text style={styles.contextText} numberOfLines={2}>Discussing: {context.title}</Text>
            <TouchableOpacity onPress={() => dispatch(setContext(null))} accessibilityRole="button" accessibilityLabel="Remove discovery context" style={styles.action}>
              <Text style={styles.link}>Remove</Text>
            </TouchableOpacity>
          </View>
        )}
        {context && (
          <TouchableOpacity style={styles.suggestion} onPress={() => ask('Summarize this discovery')}
            accessibilityRole="button" accessibilityLabel="Summarize this discovery">
            <Text style={styles.link}>Summarize this discovery</Text>
          </TouchableOpacity>
        )}
        <ScrollView ref={scroll} style={styles.conversation} contentContainerStyle={styles.content}
          onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: true })} keyboardShouldPersistTaps="handled">
          {messages.length === 0 && (
            <>
              <Text style={styles.body}>Ask about a discovery or try a prepared astronomy question.</Text>
              {suggestions.map((suggestion) => (
                <TouchableOpacity key={suggestion} style={styles.suggestion} onPress={() => ask(suggestion)}
                  accessibilityRole="button" accessibilityLabel={suggestion}>
                  <Text style={styles.link}>{suggestion}</Text>
                </TouchableOpacity>
              ))}
            </>
          )}
          {messages.map((message) => (
            <View key={message.id} style={[styles.bubble, message.role === 'user' && styles.userBubble]}>
              <Text style={styles.caption}>{message.role === 'user' ? 'You' : 'Orbit AI demo'}</Text>
              <Text style={styles.body}>{message.content}</Text>
            </View>
          ))}
          {isLoading && <ActivityIndicator accessibilityLabel="Preparing response" color={theme.colors.highlight} />}
          {!!error && (
            <View>
              <Text style={styles.body}>{error}</Text>
              <TouchableOpacity style={styles.action} onPress={() => ask(lastQuestion, true)} accessibilityRole="button" accessibilityLabel="Retry response">
                <Text style={styles.link}>Retry</Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
        <View style={styles.composer}>
          <TextInput value={input} onChangeText={setInput} placeholder="Ask a question"
            placeholderTextColor={theme.colors.textSecondary} multiline maxLength={1000}
            style={styles.input} accessibilityLabel="Ask a question" />
          <TouchableOpacity onPress={() => ask(input)} disabled={isLoading || !input.trim()}
            accessibilityRole="button" accessibilityLabel="Send question" style={styles.action}>
            <Text style={styles.link}>Send</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: theme.spacing.md },
  title: { ...theme.textStyles.screenTitle },
  notice: { ...theme.textStyles.bodySecondary, paddingHorizontal: theme.spacing.md, paddingBottom: theme.spacing.sm },
  conversation: { flex: 1 },
  content: { padding: theme.spacing.md, gap: theme.spacing.md },
  body: { ...theme.textStyles.body },
  caption: { ...theme.textStyles.caption, marginBottom: theme.spacing.xs },
  bubble: { backgroundColor: theme.colors.card, padding: theme.spacing.md, borderRadius: theme.borderRadius.lg },
  userBubble: { backgroundColor: theme.colors.primaryDark, marginLeft: theme.spacing.xl },
  suggestion: { padding: theme.spacing.md, borderRadius: theme.borderRadius.md, backgroundColor: theme.colors.card },
  link: { color: theme.colors.highlight, fontWeight: '600' },
  context: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: theme.spacing.md, backgroundColor: theme.colors.card },
  contextText: { ...theme.textStyles.bodySecondary, flex: 1 },
  action: { minHeight: 48, minWidth: 48, justifyContent: 'center', alignItems: 'center', paddingHorizontal: theme.spacing.sm },
  composer: { flexDirection: 'row', alignItems: 'center', padding: theme.spacing.sm, backgroundColor: theme.colors.backgroundSecondary },
  input: { flex: 1, color: theme.colors.textPrimary, minHeight: 48, maxHeight: 120, paddingHorizontal: theme.spacing.sm },
});
