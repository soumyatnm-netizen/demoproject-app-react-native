import { View, StyleSheet, ViewStyle, Animated } from 'react-native';
import { useEffect, useRef } from 'react';
import { components } from '../utils/theme';
import { useTheme } from '../contexts/ThemeContext';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  animated?: boolean;
}

export function Card({ children, style, animated = false }: CardProps) {
  const { colors } = useTheme();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const translateYAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    if (animated) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(translateYAnim, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      fadeAnim.setValue(1);
      translateYAnim.setValue(0);
    }
  }, []);

  const cardStyle = animated
    ? [
        styles.card,
        { backgroundColor: colors.surface, shadowColor: colors.cardShadow },
        style,
        {
          opacity: fadeAnim,
          transform: [{ translateY: translateYAnim }],
        },
      ]
    : [styles.card, { backgroundColor: colors.surface, shadowColor: colors.cardShadow }, style];

  return <Animated.View style={cardStyle}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  card: {
    borderRadius: components.card.borderRadius,
    padding: components.card.padding,
    shadowOffset: components.card.shadowOffset,
    shadowOpacity: components.card.shadowOpacity,
    shadowRadius: components.card.shadowRadius,
    elevation: components.card.elevation,
  },
});
