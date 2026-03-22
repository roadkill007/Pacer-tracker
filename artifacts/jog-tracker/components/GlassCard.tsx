import { BlurView } from "expo-blur";
import React from "react";
import {
  Platform,
  StyleSheet,
  View,
  ViewStyle,
  useColorScheme,
} from "react-native";
import Colors from "@/constants/colors";

type Props = {
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
  intensity?: number;
  borderWidth?: number;
  borderRadius?: number;
  tint?: "light" | "dark" | "extraLight" | "chromeMaterial" | "systemChromeMaterial";
  overflow?: "hidden" | "visible";
};

export function GlassCard({
  children,
  style,
  intensity = 55,
  borderWidth = 1,
  borderRadius = 20,
  tint,
  overflow = "hidden",
}: Props) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const colors = isDark ? Colors.dark : Colors.light;

  const resolvedTint =
    tint ?? (isDark ? "dark" : "light");

  const flatStyle = Array.isArray(style)
    ? StyleSheet.flatten(style)
    : style ?? {};

  if (Platform.OS === "web") {
    return (
      <View
        style={[
          {
            backgroundColor: colors.glass,
            borderRadius,
            borderWidth,
            borderColor: colors.glassBorder,
            overflow,
          },
          flatStyle,
        ]}
      >
        {children}
      </View>
    );
  }

  return (
    <BlurView
      intensity={intensity}
      tint={resolvedTint}
      style={[
        {
          borderRadius,
          borderWidth,
          borderColor: colors.glassBorder,
          overflow,
        },
        flatStyle,
      ]}
    >
      {children}
    </BlurView>
  );
}
