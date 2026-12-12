import { StyleSheet } from 'react-native';

export const colors = {
  background: '#080D1B',
  backgroundSecondary: '#10182A',
  card: '#141D32',
  textPrimary: '#FFFFFF',
  textSecondary: '#A7B0C0',
  border: '#2A3650',
  highlight: '#38BDF8',

  // Primary
  primary: '#3867FF',
  primaryLight: '#3B82F6',
  primaryDark: '#1E3A8A',

  // Secondary
  secondary: '#8B5CF6', // Purple
  secondaryLight: '#A78BFA',
  secondaryDark: '#6D28D9',

  // Accent
  accent: '#38BDF8',

  // Neutral
  white: '#FFFFFF',
  black: '#000000',
  gray50: '#F9FAFB',
  gray100: '#F3F4F6',
  gray200: '#E5E7EB',
  gray300: '#D1D5DB',
  gray400: '#9CA3AF',
  gray500: '#6B7280',
  gray600: '#4B5563',
  gray700: '#374151',
  gray800: '#1F2937',
  gray900: '#111827',

  // Semantic
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#0EA5E9',

  // Gradients (as strings for quick reference)
  gradientPrimary: 'linear-gradient(135deg, #3867FF 0%, #3B82F6 100%)',
  gradientSecondary: 'linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%)',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
  '3xl': 64,
};

export const typography = {
  fontSizes: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36,
  },
  fontWeights: {
    thin: 100,
    extralight: 200,
    light: 300,
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
    extrabold: 800,
    black: 900,
  } as const,
  lineHeights: {
    tight: 18,
    snug: 20,
    normal: 22,
    relaxed: 24,
    loose: 28,
    title: 32,
  },
};

export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
};

export const borderRadius = {
  none: 0,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 24,
  full: 9999,
};

export const breakpoints = {
  sm: 320,
  md: 768,
  lg: 1024,
  xl: 1280,
};

export const iconSizes = {
  small: 16,
  medium: 20,
  large: 24,
  display: 48,
};

export const textStyles = StyleSheet.create({
  screenTitle: {
    fontSize: typography.fontSizes['2xl'],
    lineHeight: typography.lineHeights.title,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  sectionTitle: {
    fontSize: typography.fontSizes.xl,
    lineHeight: typography.lineHeights.loose,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  body: {
    fontSize: typography.fontSizes.base,
    lineHeight: typography.lineHeights.relaxed,
    color: colors.textPrimary,
  },
  bodySecondary: {
    fontSize: typography.fontSizes.sm,
    lineHeight: typography.lineHeights.snug,
    color: colors.textSecondary,
  },
  caption: {
    fontSize: typography.fontSizes.xs,
    lineHeight: typography.lineHeights.tight,
    color: colors.textSecondary,
  },
});

export const componentStyles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    ...shadows.md,
  },
  button: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
  },
  buttonPrimary: {
    backgroundColor: colors.primary,
  },
  buttonSecondary: {
    backgroundColor: colors.backgroundSecondary,
    borderColor: colors.border,
    borderWidth: 1,
  },
  buttonText: {
    color: colors.textPrimary,
    fontSize: typography.fontSizes.base,
    lineHeight: typography.lineHeights.normal,
    fontWeight: '600',
  },
  searchBar: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.backgroundSecondary,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
  },
  searchInput: {
    flex: 1,
    paddingVertical: spacing.sm,
    fontSize: typography.fontSizes.base,
    color: colors.textPrimary,
  },
  chip: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    backgroundColor: colors.backgroundSecondary,
    borderColor: colors.border,
    borderWidth: 1,
  },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: typography.fontSizes.sm,
    lineHeight: typography.lineHeights.snug,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  tabBar: {
    backgroundColor: colors.backgroundSecondary,
    borderTopColor: colors.border,
  },
  tabLabel: {
    fontSize: typography.fontSizes.xs,
    fontWeight: '500',
  },
});

export const theme = {
  colors,
  spacing,
  typography,
  shadows,
  borderRadius,
  breakpoints,
  iconSizes,
  textStyles,
  componentStyles,
};

export type Theme = typeof theme;
