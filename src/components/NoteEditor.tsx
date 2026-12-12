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
  dark?: boolean;
}

export const MAX_NOTE_LENGTH = 500;

export const NoteEditor: React.FC<NoteEditorProps> = ({
  initialNote = '',
  onSave,
  onCancel,
  visible,
  favoriteTitle = 'Discovery',
  dark = false,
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

  const isValid = (note.trim().length > 0 || initialNote.trim().length > 0)
    && note.trim().length <= MAX_NOTE_LENGTH;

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
        <View style={[styles.modal, dark && styles.darkModal]}>
          <View style={styles.header}>
            <Text style={[styles.title, dark && styles.darkTitle]}>Edit Note</Text>
            <TouchableOpacity onPress={onCancel} accessibilityRole="button" accessibilityLabel="Close note editor">
              <X size={24} color={dark ? theme.colors.textPrimary : theme.colors.gray900} />
            </TouchableOpacity>
          </View>

          <View style={styles.subtitle}>
            <Text style={[styles.subtitleText, dark && styles.darkSubtitle]}>
              Add a personal note to "{favoriteTitle.length > 40 ? `${favoriteTitle.substring(0, 40)}...` : favoriteTitle}"
            </Text>
          </View>

          <TextInput
            style={[styles.textInput, dark && styles.darkInput]}
            placeholder="Write your note here..."
            placeholderTextColor={theme.colors.gray400}
            value={note}
            onChangeText={handleNoteChange}
            multiline
            numberOfLines={8}
            maxLength={MAX_NOTE_LENGTH}
            textAlignVertical="top"
            accessibilityLabel="Personal note"
          />

          <View style={styles.charCountContainer}>
            <Text
              style={[
                styles.charCount,
                dark && styles.darkSubtitle,
                charCount === MAX_NOTE_LENGTH && styles.charCountMax,
              ]}
            >
              {charCount}/{MAX_NOTE_LENGTH}
            </Text>
          </View>

          <View style={styles.actions}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton, dark && styles.darkCancelButton]}
              onPress={onCancel}
              accessibilityRole="button"
            >
              <Text style={[styles.cancelButtonText, dark && styles.darkTitle]}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.saveButton, !isValid && styles.saveButtonDisabled]}
              onPress={handleSave}
              disabled={!isValid}
              accessibilityRole="button"
              accessibilityLabel={initialNote ? 'Update note' : 'Add note'}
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
    ...theme.componentStyles.button,
    flex: 1,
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
    ...theme.componentStyles.buttonPrimary,
  },
  saveButtonDisabled: {
    backgroundColor: theme.colors.gray300,
  },
  saveButtonText: {
    ...theme.componentStyles.buttonText,
  },
  darkModal: {
    backgroundColor: theme.colors.card,
  },
  darkTitle: {
    color: theme.colors.textPrimary,
  },
  darkSubtitle: {
    color: theme.colors.textSecondary,
  },
  darkInput: {
    backgroundColor: theme.colors.backgroundSecondary,
    borderColor: theme.colors.border,
    color: theme.colors.textPrimary,
  },
  darkCancelButton: {
    backgroundColor: theme.colors.backgroundSecondary,
    borderColor: theme.colors.border,
  },
});
