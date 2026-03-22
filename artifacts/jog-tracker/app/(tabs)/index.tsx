import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useColorScheme,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Colors from "@/constants/colors";
import { useJog } from "@/context/JogContext";
import { useSensors } from "@/hooks/useSensors";
import { formatDistance, formatDuration, formatSpeed } from "@/utils/format";

const PULSE_MIN = 0.975;
const PULSE_MAX = 1.025;

export default function TrackScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const colors = isDark ? Colors.dark : Colors.light;
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";

  const {
    sessionState,
    elapsedSeconds,
    steps,
    distanceMeters,
    currentSpeedKmh,
    avgSpeedKmh,
    liveCalories,
    startSession,
    pauseSession,
    stopSession,
  } = useJog();

  const isRunning = sessionState === "running";
  const isPaused = sessionState === "paused";
  const isIdle = sessionState === "idle";

  useSensors(isRunning);

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const pulseRef = useRef<Animated.CompositeAnimation | null>(null);
  const [lastSavedSession, setLastSavedSession] = useState<null | {
    calories: number;
    distanceMeters: number;
    durationSeconds: number;
  }>(null);
  const [showSummary, setShowSummary] = useState(false);

  useEffect(() => {
    if (isRunning) {
      pulseRef.current = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: PULSE_MAX, duration: 800, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: PULSE_MIN, duration: 800, useNativeDriver: true }),
        ])
      );
      pulseRef.current.start();
    } else {
      pulseRef.current?.stop();
      Animated.timing(pulseAnim, { toValue: 1, duration: 300, useNativeDriver: true }).start();
    }
  }, [isRunning]);

  const handleStart = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setShowSummary(false);
    startSession();
  }, [startSession]);

  const handlePause = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    pauseSession();
  }, [pauseSession]);

  const handleStop = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const session = stopSession();
    setLastSavedSession({
      calories: session.calories,
      distanceMeters: session.distanceMeters,
      durationSeconds: session.durationSeconds,
    });
    setShowSummary(true);
  }, [stopSession]);

  const webTopPad = isWeb ? 67 : 0;
  const webBottomPad = isWeb ? 34 : 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.scrollContent,
          {
            flex: 1,
            paddingTop: isWeb ? webTopPad + 16 : insets.top + 16,
            paddingBottom: 8,
          },
        ]}
      >
        <Text style={[styles.header, { color: colors.text, fontFamily: "Inter_700Bold" }]}>
          Pacer
        </Text>

        {/* Timer Card */}
        <Animated.View style={{ transform: [{ scale: pulseAnim }], marginBottom: 16 }}>
          <View
            style={[
              styles.timerCard,
              {
                backgroundColor: isRunning ? colors.accentLight : colors.surface,
                shadowColor: colors.cardShadow,
              },
            ]}
          >
            {isRunning && (
              <LinearGradient
                colors={["#3B82F6", "#2563EB"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
            )}
            <View style={styles.timerStatusRow}>
              {isRunning && <View style={styles.liveIndicator} />}
              <Text
                style={[
                  styles.timerLabel,
                  {
                    fontFamily: "Inter_500Medium",
                    color: isRunning ? "rgba(255,255,255,0.8)" : colors.textSecondary,
                  },
                ]}
              >
                {isRunning ? "RUNNING" : isPaused ? "PAUSED" : "READY"}
              </Text>
            </View>
            <Text
              style={[
                styles.timerText,
                {
                  fontFamily: "Inter_700Bold",
                  color: isRunning ? "#FFFFFF" : colors.text,
                },
              ]}
            >
              {formatDuration(elapsedSeconds)}
            </Text>
          </View>
        </Animated.View>

        {/* Metrics Grid */}
        <View style={styles.metricsGrid}>
          <MetricCard
            icon="speedometer-outline"
            label="Speed"
            value={formatSpeed(currentSpeedKmh)}
            unit="km/h"
            colors={colors}
            highlight
          />
          <MetricCard
            icon="footsteps-outline"
            label="Steps"
            value={steps.toLocaleString()}
            unit="steps"
            colors={colors}
          />
          <MetricCard
            icon="map-outline"
            label="Distance"
            value={formatDistance(distanceMeters)}
            unit=""
            colors={colors}
          />
          <MetricCard
            icon="flame-outline"
            label="Calories"
            value={liveCalories.toString()}
            unit="kcal"
            colors={colors}
          />
        </View>

        {/* Disclaimer */}
        <Text style={[styles.disclaimer, { color: colors.textTertiary, fontFamily: "Inter_400Regular" }]}>
          ⓘ Calorie & weight estimates assume avg body weight. Add your weight for accuracy.
        </Text>

        {/* Avg Speed */}
        {!isIdle && (
          <View
            style={[
              styles.avgCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                shadowColor: colors.cardShadow,
              },
            ]}
          >
            <Ionicons name="analytics-outline" size={18} color={colors.textSecondary} />
            <Text style={[styles.avgLabel, { color: colors.textSecondary, fontFamily: "Inter_500Medium" }]}>
              Avg Speed
            </Text>
            <Text style={[styles.avgValue, { color: colors.text, fontFamily: "Inter_700Bold" }]}>
              {formatSpeed(avgSpeedKmh)} km/h
            </Text>
          </View>
        )}

        {/* Post-Session Summary */}
        {showSummary && lastSavedSession && (
          <View
            style={[
              styles.summaryCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.accent + "50",
                shadowColor: colors.cardShadow,
              },
            ]}
          >
            <View style={styles.summaryHeader}>
              <Ionicons name="checkmark-circle" size={22} color={colors.accent} />
              <Text style={[styles.summaryTitle, { color: colors.text, fontFamily: "Inter_700Bold" }]}>
                Session Saved!
              </Text>
            </View>
            <View style={styles.summaryStats}>
              <SummaryStat label="Time" value={formatDuration(lastSavedSession.durationSeconds)} colors={colors} />
              <SummaryStat label="Distance" value={formatDistance(lastSavedSession.distanceMeters)} colors={colors} />
              <SummaryStat label="Calories" value={`${lastSavedSession.calories} kcal`} colors={colors} />
            </View>
            <Pressable
              onPress={() => { setShowSummary(false); router.push("/history"); }}
              style={({ pressed }) => [{ opacity: pressed ? 0.65 : 1, marginTop: 14, alignSelf: "flex-end" }]}
            >
              <Text style={[styles.viewHistoryText, { color: colors.accent, fontFamily: "Inter_600SemiBold" }]}>
                View History →
              </Text>
            </Pressable>
          </View>
        )}
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        {isIdle && (
          <Pressable
            onPress={handleStart}
            style={({ pressed }) => [{ opacity: pressed ? 0.85 : 1 }]}
          >
            <LinearGradient
              colors={["#3B82F6", "#2563EB", "#1D4ED8"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.startBtnInner}
            >
              <Ionicons name="play" size={26} color="#fff" />
              <Text style={[styles.btnText, { fontFamily: "Inter_700Bold" }]}>Start</Text>
            </LinearGradient>
          </Pressable>
        )}

        {isRunning && (
          <View style={styles.runningControls}>
            <Pressable
              onPress={handlePause}
              style={({ pressed }) => [
                styles.iconBtn,
                { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <Ionicons name="pause" size={24} color={colors.text} />
            </Pressable>
            <Pressable
              onPress={handleStop}
              style={({ pressed }) => [{ opacity: pressed ? 0.85 : 1 }]}
            >
              <LinearGradient
                colors={["#F87171", "#EF4444", "#DC2626"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.startBtnInner}
              >
                <Ionicons name="stop" size={22} color="#fff" />
                <Text style={[styles.btnText, { fontFamily: "Inter_700Bold" }]}>Stop</Text>
              </LinearGradient>
            </Pressable>
          </View>
        )}

        {isPaused && (
          <View style={styles.runningControls}>
            <Pressable
              onPress={handleStart}
              style={({ pressed }) => [{ opacity: pressed ? 0.85 : 1 }]}
            >
              <LinearGradient
                colors={["#3B82F6", "#2563EB", "#1D4ED8"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.startBtnInner}
              >
                <Ionicons name="play" size={22} color="#fff" />
                <Text style={[styles.btnText, { fontFamily: "Inter_700Bold" }]}>Resume</Text>
              </LinearGradient>
            </Pressable>
            <Pressable
              onPress={handleStop}
              style={({ pressed }) => [
                styles.iconBtn,
                { backgroundColor: "#FEE2E2", borderColor: "#FECACA", opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <Ionicons name="stop" size={24} color="#EF4444" />
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}

function MetricCard({
  icon,
  label,
  value,
  unit,
  colors,
  highlight,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  unit: string;
  colors: typeof Colors.light;
  highlight?: boolean;
}) {
  return (
    <View
      style={[
        styles.metricCard,
        {
          backgroundColor: highlight ? colors.accent + "10" : colors.surface,
          borderColor: highlight ? colors.accent + "35" : colors.border,
          shadowColor: colors.cardShadow,
        },
      ]}
    >
      <Ionicons name={icon} size={20} color={highlight ? colors.accent : colors.textSecondary} />
      <Text style={[styles.metricLabel, { color: colors.textSecondary, fontFamily: "Inter_500Medium" }]}>
        {label}
      </Text>
      <Text style={[styles.metricValue, { color: highlight ? colors.accent : colors.text, fontFamily: "Inter_700Bold" }]}>
        {value}
      </Text>
      {unit ? (
        <Text style={[styles.metricUnit, { color: colors.textTertiary, fontFamily: "Inter_400Regular" }]}>
          {unit}
        </Text>
      ) : null}
    </View>
  );
}

function SummaryStat({
  label,
  value,
  colors,
}: {
  label: string;
  value: string;
  colors: typeof Colors.light;
}) {
  return (
    <View style={{ alignItems: "center", flex: 1 }}>
      <Text style={[{ fontSize: 11, marginBottom: 4 }, { color: colors.textSecondary, fontFamily: "Inter_500Medium" }]}>
        {label}
      </Text>
      <Text style={[{ fontSize: 14 }, { color: colors.text, fontFamily: "Inter_700Bold" }]}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingHorizontal: 20 },
  header: {
    fontSize: 23,
    marginBottom: 22,
    letterSpacing: -0.5,
    fontWeight: "bold",
    textAlign: "center",
  },
  timerCard: {
    borderRadius: 24,
    paddingVertical: 3,
    paddingHorizontal: 32,
    alignItems: "center",
    overflow: "hidden",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 3,
  },
  timerStatusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
  },
  liveIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(255,255,255,0.9)",
  },
  timerLabel: {
    fontSize: 12,
    letterSpacing: 2.5,
    paddingTop: 9,
    paddingBottom: 0,
  },
  timerText: {
    fontSize: 53,
    letterSpacing: -2,
    marginTop: -5,
    marginBottom: -5,
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 12,
  },
  metricCard: {
    width: "47.5%",
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    gap: 4,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 2,
  },
  metricLabel: { fontSize: 12, marginTop: 4 },
  metricValue: { fontSize: 24, marginTop: 2 },
  metricUnit: { fontSize: 11 },
  disclaimer: {
    fontSize: 11,
    textAlign: "center",
    marginTop: 6,
    marginBottom: 4,
    paddingHorizontal: 8,
    lineHeight: 16,
  },
  avgCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    marginTop: 4,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 2,
  },
  avgLabel: { flex: 1, fontSize: 14 },
  avgValue: { fontSize: 16 },
  summaryCard: {
    borderRadius: 20,
    borderWidth: 1.5,
    padding: 20,
    marginTop: 16,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 3,
  },
  summaryHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
  summaryTitle: { fontSize: 17 },
  summaryStats: { flexDirection: "row", justifyContent: "space-between" },
  viewHistoryText: { fontSize: 14 },
  controls: {
    alignItems: "center",
    paddingVertical: 7,
  },
  startBtnInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 18,
    paddingHorizontal: 48,
    borderRadius: 50,
    shadowColor: "#2563EB",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 14,
    elevation: 7,
  },
  iconBtn: {
    width: 60,
    height: 60,
    borderRadius: 50,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  runningControls: {
    flexDirection: "row",
    gap: 16,
    alignItems: "center",
  },
  btnText: { fontSize: 18, color: "#fff", letterSpacing: -0.2 },
});
