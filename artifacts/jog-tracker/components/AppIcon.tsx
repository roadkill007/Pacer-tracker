import React from "react";
import { Image, ImageStyle, StyleProp } from "react-native";

const icons: Record<string, ReturnType<typeof require>> = {
  "speedometer-outline": require("@/assets/icons/speedometer.png"),
  "footsteps-outline":   require("@/assets/icons/footsteps.png"),
  "map-outline":         require("@/assets/icons/map.png"),
  "flame-outline":       require("@/assets/icons/flame.png"),
  "analytics-outline":   require("@/assets/icons/analytics.png"),
  "checkmark-circle":    require("@/assets/icons/checkmark.png"),
  "play":                require("@/assets/icons/play.png"),
  "pause":               require("@/assets/icons/pause.png"),
  "stop":                require("@/assets/icons/stop.png"),
  "timer-outline":       require("@/assets/icons/timer.png"),
  "stopwatch-outline":   require("@/assets/icons/timer.png"),
  "trending-up-outline": require("@/assets/icons/trending-up.png"),
  "barbell-outline":     require("@/assets/icons/barbell.png"),
  "scale-outline":       require("@/assets/icons/scale.png"),
  "fitness":             require("@/assets/icons/fitness.png"),
  "fitness-outline":     require("@/assets/icons/fitness.png"),
  "bar-chart":           require("@/assets/icons/bar-chart.png"),
  "time":                require("@/assets/icons/clock.png"),
  "trash-outline":       require("@/assets/icons/trash.png"),
  "trail-sign-outline":  require("@/assets/icons/trail-sign.png"),
  "flash-outline":       require("@/assets/icons/flash.png"),
};

interface AppIconProps {
  name: keyof typeof icons;
  size?: number;
  color?: string;
  style?: StyleProp<ImageStyle>;
}

export default function AppIcon({ name, size = 24, color = "#000", style }: AppIconProps) {
  const source = icons[name] ?? icons["fitness"];
  return (
    <Image
      source={source}
      tintColor={color}
      style={[{ width: size, height: size }, style]}
      resizeMode="contain"
    />
  );
}
