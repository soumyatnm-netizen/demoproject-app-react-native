import { Platform } from "react-native";

// Color Palette based on design system
export const colorPalette = {
  primary: '#4a2545',
  primaryLight: '#5a3555',
  purpleGradientStart: '#4a2545',
  purpleGradientEnd: '#8b5cf6',
  backgroundLight: '#f8f5f2', // Cream/off-white
  backgroundDark: '#111827', // Dark mode background
  white: '#FFFFFF',
  successGreen: '#22c55e',
  gray800: '#1f2937',
  textPrimary: '#4a2545',
  textSecondary: 'rgba(74, 37, 69, 0.6)', // 60% opacity
  error: '#ef4444',
  warning: '#f59e0b',
};

// Light mode colors
export const lightColors = {
  primary: colorPalette.primary,
  primaryLight: colorPalette.primaryLight,
  secondary: colorPalette.purpleGradientEnd,
  background: colorPalette.backgroundLight,
  surface: colorPalette.white,
  text: colorPalette.textPrimary,
  textLight: colorPalette.textSecondary,
  success: colorPalette.successGreen,
  error: colorPalette.error,
  warning: colorPalette.warning,
  border: 'rgba(74, 37, 69, 0.2)',
  borderFocus: colorPalette.primary,
  inputBackground: colorPalette.white,
  cardShadow: 'rgba(0, 0, 0, 0.1)',
  mascotBadge: 'rgba(255, 255, 255, 0.8)',
};

// Dark mode colors
export const darkColors = {
  primary: colorPalette.primary,
  primaryLight: colorPalette.primaryLight,
  secondary: colorPalette.purpleGradientEnd,
  background: colorPalette.backgroundDark,
  surface: colorPalette.gray800,
  text: colorPalette.white,
  textLight: 'rgba(255, 255, 255, 0.6)',
  success: colorPalette.successGreen,
  error: colorPalette.error,
  warning: colorPalette.warning,
  border: 'rgba(255, 255, 255, 0.2)',
  borderFocus: colorPalette.purpleGradientEnd,
  inputBackground: colorPalette.gray800,
  cardShadow: 'rgba(0, 0, 0, 0.3)',
  mascotBadge: 'rgba(0, 0, 0, 0.8)',
};

// Legacy colors object for backward compatibility
export const colors = lightColors;

// Export context hook (re-export from context file)
export { useTheme } from '../contexts/ThemeContext';

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const borderRadius = {
  sm: 8,
  md: 12, // Input fields
  lg: 16, // Cards
  xl: 24,
  full: 9999,
};

// Typography based on design system
export const typography = {
  // Page Titles - Playfair Display (can be replaced with custom font)
  pageTitle: {
    fontSize: 28,
    fontWeight: '700' as const,
    // fontFamily: 'PlayfairDisplay-Bold', // Uncomment when font is added
  },
  pageTitleLarge: {
    fontSize: 32,
    fontWeight: '700' as const,
  },
  // Section Headers
  sectionHeader: {
    fontSize: 20,
    fontWeight: '600' as const,
  },
  sectionHeaderSmall: {
    fontSize: 18,
    fontWeight: '600' as const,
  },
  // Body Text
  body: {
    fontSize: 16,
    fontWeight: '400' as const,
  },
  bodySmall: {
    fontSize: 14,
    fontWeight: '400' as const,
  },
  // Buttons
  button: {
    fontSize: 16,
    fontWeight: '500' as const,
  },
  buttonSmall: {
    fontSize: 14,
    fontWeight: '500' as const,
  },
  // Captions
  caption: {
    fontSize: 12,
    fontWeight: '400' as const,
  },
};

// Mascot emojis
export const mascots = {
  main: ['✨', '🎨', '🚀', '💫', '🌟'],
  pricing: ['💎', '✨', '🚀', '🎯'],
  celebration: ['🎉', '🥳'],
  freePlan: '🎁',
  gift: '🎁',
  sparkles: '✨',
  art: '🎨',
  rocket: '🚀',
  star: '🌟',
  diamond: '💎',
  target: '🎯',
  party: '🎉',
  celebrate: '🥳',
};

// Component styling constants
export const components = {
  button: {
    borderRadius: borderRadius.md, // 12px
    paddingVertical: spacing.md, // 12-16px
    paddingHorizontal: spacing.lg,
    disabledOpacity: 0.5,
  },
  card: {
    borderRadius: borderRadius.lg, // 16px
    padding: spacing.lg, // 16-24px
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  input: {
    borderRadius: borderRadius.md, // 12px
    borderWidth: 1,
    padding: spacing.md, // 12-16px
  },
};

// Animation configurations
export const animations = {
  spring: {
    damping: 15,
    stiffness: 100,
  },
  timing: {
    duration: 300,
  },
  fadeIn: {
    duration: 400,
    useNativeDriver: true,
  },
  scaleUp: {
    from: 0,
    to: 1,
    duration: 400,
    useNativeDriver: true,
  },
  buttonPress: {
    scale: 0.95,
    duration: 100,
  },
};


export const Colors = {
  light: {
    text: "#4a2545",
    textSecondary: "rgba(74, 37, 69, 0.6)",
    buttonText: "#FFFFFF",
    tabIconDefault: "rgba(74, 37, 69, 0.5)",
    tabIconSelected: "#4a2545",
    link: "#4a2545",
    primary: "#4a2545",
    backgroundRoot: "#f8f5f2",
    backgroundDefault: "#FFFFFF",
    backgroundSecondary: "#f0ebe7",
    backgroundTertiary: "#e8e1dc",
    success: "#22c55e",
    error: "#ef4444",
    warning: "#f59e0b",
    border: "rgba(74, 37, 69, 0.2)",
    borderFocused: "#4a2545",
    cardShadow: "rgba(0, 0, 0, 0.1)",
    purple: "#8b5cf6",
    gradientStart: "#4a2545",
    gradientEnd: "#8b5cf6",
  },
  dark: {
    text: "#ECEDEE",
    textSecondary: "rgba(236, 237, 238, 0.6)",
    buttonText: "#FFFFFF",
    tabIconDefault: "#9BA1A6",
    tabIconSelected: "#8b5cf6",
    link: "#8b5cf6",
    primary: "#8b5cf6",
    backgroundRoot: "#111827",
    backgroundDefault: "#1f2937",
    backgroundSecondary: "#374151",
    backgroundTertiary: "#4b5563",
    success: "#22c55e",
    error: "#ef4444",
    warning: "#f59e0b",
    border: "rgba(255, 255, 255, 0.2)",
    borderFocused: "#8b5cf6",
    cardShadow: "rgba(0, 0, 0, 0.3)",
    purple: "#8b5cf6",
    gradientStart: "#4a2545",
    gradientEnd: "#8b5cf6",
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  "2xl": 24,
  "3xl": 32,
  "4xl": 40,
  "5xl": 48,
  inputHeight: 48,
  buttonHeight: 52,
};

export const BorderRadius = {
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  "2xl": 32,
  "3xl": 40,
  full: 9999,
};

export const Typography = {
  h1: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: "700" as const,
  },
  h2: {
    fontSize: 28,
    lineHeight: 36,
    fontWeight: "700" as const,
  },
  h3: {
    fontSize: 24,
    lineHeight: 32,
    fontWeight: "600" as const,
  },
  h4: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: "600" as const,
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "400" as const,
  },
  small: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "400" as const,
  },
  caption: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "400" as const,
  },
  link: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "500" as const,
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: "system-ui",
    serif: "ui-serif",
    rounded: "ui-rounded",
    mono: "ui-monospace",
    display: "PlayfairDisplay_700Bold",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
    display: "PlayfairDisplay_700Bold",
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded:
      "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
    display: "'Playfair Display', Georgia, serif",
  },
});

export const Shadows = {
  card: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  cardHover: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  button: {
    shadowColor: "#4a2545",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
};