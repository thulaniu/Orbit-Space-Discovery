/**
 * NoteEditor Component
 * Reusable note editor with text input, character count and save/cancel actions
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { X } from 'react-native-feather';
import { theme } from '../theme';

interface NoteEditorProps {
  initialNote?: string;
  onSave: (note: string) => void;
  onCancel: () => void;
  visible: boolean;
  favoriteTitle?: string;
}

const MAX_NOTE_LENGTH = 500;

export const NoteEditor: React.FC<NoteEditorProps> = ({
  initialNote = '',
  onSave,
  onCancel,
  visible,
  favoriteTitle = 'Discovery',
}) => {
  const [note, setNote] = useState(initialNote);
  const [charCount, setCharCount] = useState(initialNote.length);

  useEffect(() => {
    setNote(initialNote);
    setCharCount(initialNote.length);
  }, [initialNote, visible]);

  const handleNoteChange = (text: string) => {
    if (text.length <= MAX_NOTE_LENGTH) {
      setNote(text);
      setCharCount(text.length);
    }
  };

  const handleSave = () => {
    onSave(note.trim());
  };

  const isValid = note.trim().length > 0 && note.trim().length <= MAX_NOTE_LENGTH;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onCancel}
    >
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.overlay} />
        <View style={styles.modal}>
          <View style={styles.header}>
            <Text style={styles.title}>Edit Note</Text>
            <TouchableOpacity onPress={onCancel}>
              <X size={24} color={theme.colors.gray900} />
            </TouchableOpacity>
          </View>

          <View style={styles.subtitle}>
            <Text style={styles.subtitleText}>
              Add a personal note to "{favoriteTitle.substring(0, 40)}..."
            </Text>
          </View>

          <TextInput
            style={styles.textInput}
            placeholder="Write your note here..."
            placeholderTextColor={theme.colors.gray400}
            value={note}
            onChangeText={handleNoteChange}
            multiline
            numberOfLines={8}
            maxLength={MAX_NOTE_LENGTH}
            textAlignVertical="top"
          />

          <View style={styles.charCountContainer}>
            <Text
              style={[
                styles.charCount,
                charCount === MAX_NOTE_LENGTH && styles.charCountMax,
              ]}
            >
              {charCount}/{MAX_NOTE_LENGTH}
            </Text>
          </View>

          <View style={styles.actions}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={onCancel}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.saveButton, !isValid && styles.saveButtonDisabled]}
              onPress={handleSave}
              disabled={!isValid}
            >
              <Text style={styles.saveButtonText}>
                {initialNote ? 'Update' : 'Add'} Note
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  overlay: {
    flex: 1,
  },
  modal: {
    backgroundColor: theme.colors.white,
    borderTopLeftRadius: theme.borderRadius.lg,
    borderTopRightRadius: theme.borderRadius.lg,
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.lg,
    paddingBottom: theme.spacing.lg,
    maxHeight: '80%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  title: {
    fontSize: theme.typography.fontSizes.xl,
    fontWeight: 'bold' as const,
    color: theme.colors.gray900,
  },
  subtitle: {
    marginBottom: theme.spacing.md,
  },
  subtitleText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.gray600,
    lineHeight: theme.typography.lineHeights.relaxed,
  },
  textInput: {
    borderWidth: 1,
    borderColor: theme.colors.gray300,
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    fontSize: theme.typography.fontSizes.base,
    color: theme.colors.gray900,
    minHeight: 150,
    marginBottom: theme.spacing.md,
    fontFamily: 'System',
  },
  charCountContainer: {
    alignItems: 'flex-end',
    marginBottom: theme.spacing.lg,
  },
  charCount: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.gray500,
  },
  charCountMax: {
    color: theme.colors.error,
    fontWeight: '600' as const,
  },
  actions: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  button: {
    flex: 1,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
  },
  cancelButton: {
    borderWidth: 1,
    borderColor: theme.colors.gray300,
    backgroundColor: theme.colors.gray50,
  },
  cancelButtonText: {
    color: theme.colors.gray700,
    fontWeight: '600' as const,
    fontSize: theme.typography.fontSizes.base,
  },
  saveButton: {
    backgroundColor: theme.colors.primary,
  },
  saveButtonDisabled: {
    backgroundColor: theme.colors.gray300,
  },
  saveButtonText: {
    color: theme.colors.white,
    fontWeight: '600' as const,
    fontSize: theme.typography.fontSizes.base,
  },
});
