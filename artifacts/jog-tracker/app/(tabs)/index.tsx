import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useColorScheme,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Colors from "@/constants/colors";
import { useJog } from "@/context/JogContext";
import { useSensors } from "@/hooks/useSensors";
import {
  formatDistance,
  formatDuration,
  formatSpeed,
} from "@/utils/format";

const PULSE_MIN = 0.97;
const PULSE_MAX = 1.03;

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
  const [lastSavedSession, setLastSavedSession] = useState<null | { calories: number; distanceMeters: number; durationSeconds: number }>(null);
  const [showSummary, setShowSummary] = useState(false);

  useEffect(() => {
    if (isRunning) {
      pulseRef.current = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: PULSE_MAX,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: PULSE_MIN,
            duration: 600,
            useNativeDriver: true,
          }),
        ])
      );
      pulseRef.current.start();
    } else {
      pulseRef.current?.stop();
      Animated.timing(pulseAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start();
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
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: isWeb ? webTopPad : insets.top + 16,
            paddingBottom: isWeb ? webBottomPad + 120 : insets.bottom + 120,
          },
        ]}
      >
        {/* Header */}
        <Text style={[styles.header, { color: colors.text, fontFamily: "Inter_700Bold" }]}>
          JogTracker
        </Text>

        {/* Big Timer */}
        <Animated.View style={[styles.timerContainer, { transform: [{ scale: pulseAnim }] }]}>
          <LinearGradient
            colors={
              isRunning
                ? [colors.accent, colors.accentDark]
                : isPaused
                ? [colors.surfaceSecondary, colors.surface]
                : [colors.surface, colors.surfaceSecondary]
            }
            style={[styles.timerCard, { shadowColor: colors.cardShadow }]}
          >
            <Text style={[styles.timerLabel, { color: isRunning ? "rgba(255,255,255,0.7)" : colors.textSecondary, fontFamily: "Inter_500Medium" }]}>
              {isRunning ? "● RUNNING" : isPaused ? "⏸ PAUSED" : "READY"}
            </Text>
            <Text
              style={[
                styles.timerText,
                {
                  color: isRunning ? "#FFFFFF" : colors.text,
                  fontFamily: "Inter_700Bold",
                },
              ]}
            >
              {formatDuration(elapsedSeconds)}
            </Text>
          </LinearGradient>
        </Animated.View>

        {/* Metrics Row */}
        <View style={styles.metricsRow}>
          <MetricCard
            icon="speedometer-outline"
            label="Speed"
            value={formatSpeed(currentSpeedKmh)}
            unit="km/h"
            colors={colors}
            accent
          />
          <MetricCard
            icon="footsteps-outline"
            label="Steps"
            value={steps.toLocaleString()}
            unit="steps"
            colors={colors}
          />
        </View>

        <View style={styles.metricsRow}>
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

        {/* Avg Speed */}
        {!isIdle && (
          <View
            style={[
              styles.avgCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Ionicons name="analytics-outline" size={20} color={colors.textSecondary} />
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
          <View style={[styles.summaryCard, { backgroundColor: colors.surface, borderColor: colors.accent }]}>
            <LinearGradient
              colors={[colors.accent + "15", colors.accent + "05"]}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.summaryHeader}>
              <Ionicons name="checkmark-circle" size={24} color={colors.accent} />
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
              onPress={() => {
                setShowSummary(false);
                router.push("/history");
              }}
              style={({ pressed }) => [styles.viewHistoryBtn, { opacity: pressed ? 0.7 : 1 }]}
            >
              <Text style={[styles.viewHistoryText, { color: colors.accent, fontFamily: "Inter_600SemiBold" }]}>
                View History →
              </Text>
            </Pressable>
          </View>
        )}
      </ScrollView>

      {/* Control Buttons */}
      <View
        style={[
          styles.controls,
          {
            paddingBottom: isWeb ? webBottomPad + 84 : insets.bottom + 100,
            backgroundColor: "transparent",
          },
        ]}
      >
        {isIdle && (
          <Pressable
            onPress={handleStart}
            style={({ pressed }) => [styles.startBtn, { backgroundColor: colors.accent, opacity: pressed ? 0.88 : 1 }]}
          >
            <Ionicons name="play" size={28} color="#fff" />
            <Text style={[styles.btnText, { fontFamily: "Inter_700Bold" }]}>Start</Text>
          </Pressable>
        )}

        {isRunning && (
          <View style={styles.runningControls}>
            <Pressable
              onPress={handlePause}
              style={({ pressed }) => [
                styles.secondaryBtn,
                { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <Ionicons name="pause" size={24} color={colors.text} />
            </Pressable>
            <Pressable
              onPress={handleStop}
              style={({ pressed }) => [
                styles.stopBtn,
                { backgroundColor: "#EF4444", opacity: pressed ? 0.85 : 1 },
              ]}
            >
              <Ionicons name="stop" size={24} color="#fff" />
              <Text style={[styles.btnText, { fontFamily: "Inter_700Bold" }]}>Stop</Text>
            </Pressable>
          </View>
        )}

        {isPaused && (
          <View style={styles.runningControls}>
            <Pressable
              onPress={handleStart}
              style={({ pressed }) => [styles.startBtn, { backgroundColor: colors.accent, opacity: pressed ? 0.88 : 1 }]}
            >
              <Ionicons name="play" size={24} color="#fff" />
              <Text style={[styles.btnText, { fontFamily: "Inter_700Bold" }]}>Resume</Text>
            </Pressable>
            <Pressable
              onPress={handleStop}
              style={({ pressed }) => [
                styles.secondaryBtn,
                { backgroundColor: "#EF4444", borderColor: "#EF4444", opacity: pressed ? 0.85 : 1 },
              ]}
            >
              <Ionicons name="stop" size={24} color="#fff" />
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
  accent,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  unit: string;
  colors: typeof Colors.light;
  accent?: boolean;
}) {
  return (
    <View
      style={[
        styles.metricCard,
        {
          backgroundColor: colors.surface,
          borderColor: accent ? colors.accent + "40" : colors.border,
        },
      ]}
    >
      <Ionicons name={icon} size={20} color={accent ? colors.accent : colors.textSecondary} />
      <Text style={[styles.metricLabel, { color: colors.textSecondary, fontFamily: "Inter_500Medium" }]}>
        {label}
      </Text>
      <Text style={[styles.metricValue, { color: accent ? colors.accent : colors.text, fontFamily: "Inter_700Bold" }]}>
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
    <View style={styles.summaryStat}>
      <Text style={[styles.summaryStatLabel, { color: colors.textSecondary, fontFamily: "Inter_500Medium" }]}>
        {label}
      </Text>
      <Text style={[styles.summaryStatValue, { color: colors.text, fontFamily: "Inter_700Bold" }]}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingHorizontal: 20 },
  header: {
    fontSize: 28,
    marginBottom: 24,
  },
  timerContainer: {
    marginBottom: 20,
  },
  timerCard: {
    borderRadius: 24,
    padding: 32,
    alignItems: "center",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 4,
  },
  timerLabel: {
    fontSize: 12,
    letterSpacing: 2,
    marginBottom: 8,
  },
  timerText: {
    fontSize: 56,
    letterSpacing: -2,
  },
  metricsRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 12,
  },
  metricCard: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    gap: 4,
  },
  metricLabel: {
    fontSize: 12,
    marginTop: 4,
  },
  metricValue: {
    fontSize: 22,
  },
  metricUnit: {
    fontSize: 11,
  },
  avgCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    marginTop: 4,
  },
  avgLabel: {
    flex: 1,
    fontSize: 14,
  },
  avgValue: {
    fontSize: 16,
  },
  summaryCard: {
    borderRadius: 18,
    padding: 20,
    marginTop: 16,
    borderWidth: 1.5,
    overflow: "hidden",
  },
  summaryHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
  summaryTitle: {
    fontSize: 18,
  },
  summaryStats: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  summaryStat: {
    alignItems: "center",
    flex: 1,
  },
  summaryStatLabel: {
    fontSize: 11,
    marginBottom: 4,
  },
  summaryStatValue: {
    fontSize: 15,
  },
  viewHistoryBtn: {
    marginTop: 16,
    alignSelf: "flex-end",
  },
  viewHistoryText: {
    fontSize: 14,
  },
  controls: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  startBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 18,
    paddingHorizontal: 48,
    borderRadius: 50,
    shadowColor: "#FF5E1F",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 6,
  },
  stopBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 18,
    paddingHorizontal: 32,
    borderRadius: 50,
  },
  secondaryBtn: {
    padding: 18,
    borderRadius: 50,
    borderWidth: 1.5,
  },
  runningControls: {
    flexDirection: "row",
    gap: 16,
    alignItems: "center",
  },
  btnText: {
    fontSize: 18,
    color: "#fff",
  },
});
