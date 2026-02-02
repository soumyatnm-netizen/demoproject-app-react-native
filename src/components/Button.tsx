import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, ViewStyle, TextStyle, Animated, Pressable } from 'react-native';
import { borderRadius, spacing, components, typography } from '../utils/theme';
import { useTheme } from '../contexts/ThemeContext';
import { useRef } from 'react';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  icon?: React.ReactNode;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  style,
  textStyle,
  icon,
}: ButtonProps) {
  const { colors } = useTheme();
  const isDisabled = disabled || loading;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4,
    }).start();
  };

  const buttonStyles = [
    styles.base,
    { backgroundColor: variant === 'primary' ? colors.primary : variant === 'secondary' ? colors.surface : 'transparent' },
    variant === 'primary' && { shadowColor: colors.primary, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 4, elevation: 3 },
    variant === 'secondary' && { borderWidth: 1.5, borderColor: colors.primary, shadowOpacity: 0, elevation: 0 },
    variant === 'outline' && { borderWidth: 1.5, borderColor: colors.border, shadowOpacity: 0, elevation: 0 },
    variant === 'ghost' && { shadowOpacity: 0, elevation: 0 },
    styles[`size_${size}`],
    isDisabled && styles.disabled,
    style,
  ];

  const textStyles = [
    styles.text,
    { color: variant === 'primary' ? '#fff' : colors.primary },
    styles[`textSize_${size}`],
    textStyle,
  ];

  return (
    <Pressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={onPress}
      disabled={isDisabled}
    >
      <Animated.View style={[buttonStyles, { transform: [{ scale: scaleAnim }] }]}>
        {loading ? (
          <ActivityIndicator color={variant === 'primary' ? '#fff' : colors.primary} />
        ) : (
          <>
            {icon}
            <Text style={textStyles}>{title}</Text>
          </>
        )}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: components.button.borderRadius,
    gap: spacing.sm,
  },
  size_sm: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  size_md: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  size_lg: {
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
  },
  disabled: {
    opacity: components.button.disabledOpacity,
  },
  text: {
    fontWeight: typography.button.fontWeight,
  },
  textSize_sm: {
    fontSize: typography.buttonSmall.fontSize,
  },
  textSize_md: {
    fontSize: typography.button.fontSize,
  },
  textSize_lg: {
    fontSize: 18,
  },
});
