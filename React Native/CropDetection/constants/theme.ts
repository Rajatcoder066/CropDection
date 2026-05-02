/**
 * Crop Disease Detection — Design Tokens
 * Nature-inspired premium color palette with dark mode support.
 */

import { Platform } from 'react-native';

export const Colors = {
  primary: '#2D7D46',
  primaryLight: '#4CAF50',
  primaryDark: '#1B5E20',
  secondary: '#8BC34A',
  secondaryLight: '#AED581',
  accent: '#FF9800',
  accentLight: '#FFB74D',
  danger: '#E53935',
  dangerLight: '#EF5350',
  warning: '#FFC107',
  info: '#29B6F6',

  light: {
    text: '#1A2E1A',
    textSecondary: '#5A6B5A',
    textTertiary: '#8A9B8A',
    background: '#F5F7F3',
    surface: '#FFFFFF',
    surfaceElevated: '#FFFFFF',
    border: '#E0E8DC',
    borderLight: '#EDF2EA',
    tint: '#2D7D46',
    icon: '#5A6B5A',
    tabIconDefault: '#8A9B8A',
    tabIconSelected: '#2D7D46',
    cardShadow: 'rgba(45, 125, 70, 0.08)',
    overlay: 'rgba(0, 0, 0, 0.4)',
    inputBg: '#F0F4ED',
    successBg: '#E8F5E9',
    warningBg: '#FFF8E1',
    dangerBg: '#FFEBEE',
  },
  dark: {
    text: '#E8F0E8',
    textSecondary: '#A8B8A8',
    textTertiary: '#6A7A6A',
    background: '#0D1A0F',
    surface: '#162018',
    surfaceElevated: '#1E2E20',
    border: '#2A3C2C',
    borderLight: '#1E2E20',
    tint: '#4CAF50',
    icon: '#A8B8A8',
    tabIconDefault: '#6A7A6A',
    tabIconSelected: '#4CAF50',
    cardShadow: 'rgba(0, 0, 0, 0.3)',
    overlay: 'rgba(0, 0, 0, 0.6)',
    inputBg: '#1E2E20',
    successBg: '#1B3A1E',
    warningBg: '#332B00',
    dangerBg: '#3B1414',
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
};

export const FontSize = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 22,
  xxl: 28,
  hero: 36,
};

export const Fonts = Platform.select({
  ios: {
    sans: 'System',
    serif: 'Georgia',
    mono: 'Menlo',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    mono: 'monospace',
  },
});

export const CONFIDENCE_THRESHOLD = 0.6;
