import React from "react";
import { View, StyleSheet } from "react-native";
import { Feather } from "@expo/vector-icons";
import Animated, {
  useAnimatedStyle,
  withSpring,
  withDelay,
  useSharedValue,
  runOnJS,
} from "react-native-reanimated";
import { useTheme } from "../hooks/useTheme";
import { Shadows } from "../utils/theme";

type MascotType = "sparkle" | "palette" | "rocket" | "gift" | "star" | "zap" | "crown"|'upload';

interface MascotBadgeProps {
  type?: MascotType;
  size?: "small" | "medium" | "large";
  delay?: number;
}

const iconMap: Record<MascotType, keyof typeof Feather.glyphMap> = {
  sparkle: "star",
  palette: "image",
  rocket: "zap",
  gift: "gift",
  star: "award",
  zap: "zap",
  crown: "award",
  upload: "upload",
};

const sizeMap = {
  small: { container: 40, icon: 18 },
  medium: { container: 56, icon: 24 },
  large: { container: 72, icon: 32 },
};

export function MascotBadge({
  type = "sparkle",
  size = "medium",
  delay = 0,
}: MascotBadgeProps) {
  const { theme } = useTheme();
  const scale = useSharedValue(0);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      scale.value = withDelay(
        delay,
        withSpring(1, {
          damping: 12,
          stiffness: 200,
        })
      );
      runOnJS(setMounted)(true);
    }, 100);
    return () => clearTimeout(timer);
  }, [delay]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const dimensions = sizeMap[size];

  return (
    <Animated.View
      style={[
        styles.container,
        {
          width: dimensions.container,
          height: dimensions.container,
          borderRadius: dimensions.container / 2,
          backgroundColor: "rgba(255, 255, 255, 0.9)",
        },
        Shadows.card,
        animatedStyle,
      ]}
    >
      <Feather
        name={iconMap[type]}
        size={dimensions.icon}
        color={theme.primary}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
  },
});
