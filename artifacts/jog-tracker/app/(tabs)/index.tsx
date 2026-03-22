import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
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
const SCREEN_WIDTH = Dimensions.get("window").width;
const CARD_GAP = 12;
const H_PAD = 20;
const CARD_WIDTH = (SCREEN_WIDTH - H_PAD * 2 - CARD_GAP) / 2;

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

  useSensors(!isIdle, isRunning);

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

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.scrollContent,
          {
            flex: 1,
            paddingTop: isWeb ? 83 : insets.top + 16,
            paddingBottom: 8,
          },
        ]}
      >
        <Text style={[styles.header, { color: colors.text, fontFamily: "Inter_700Bold" }]}>
          Pacer
        </Text>

        {/* Timer Card */}
        <Animated.View style={[styles.timerCardShadow, { transform: [{ scale: pulseAnim }], marginBottom: 16 }]}>
          <View
            style={[
              styles.timerCard,
              { backgroundColor: isRunning ? "#2563EB" : colors.surface },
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

        {/* Metrics Grid — 2×2, explicit margins instead of gap */}
        <View style={styles.metricsRow}>
          <MetricCard
            icon="speedometer-outline"
            label="Speed"
            value={formatSpeed(currentSpeedKmh)}
            unit="km/h"
            colors={colors}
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

        {/* Disclaimer */}
        <Text style={[styles.disclaimer, { color: colors.textTertiary, fontFamily: "Inter_400Regular" }]}>
          Calorie & weight estimates assume avg body weight.
        </Text>

        {/* Avg Speed */}
        {!isIdle && (
          <View
            style={[
              styles.avgCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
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
                borderColor: "#e5e9f0",
                paddingTop: 5,
                paddingBottom: 5,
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
      <View style={[styles.controls, { paddingBottom: isWeb ? 34 : insets.bottom + 8 }]}>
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
            <View style={styles.runningControlsGap} />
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
            <View style={styles.runningControlsGap} />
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
    <View style={[styles.metricCardShadow, { shadowColor: colors.cardShadow }]}>
      <View
        style={[
          styles.metricCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Ionicons name={icon} size={20} color={highlight ? colors.accent : colors.textSecondary} />
        <Text style={[styles.metricLabel, { color: colors.textSecondary, fontFamily: "Inter_500Medium" }]}>
          {label}
        </Text>
        <Text style={[styles.metricValue, { color: colors.text, fontFamily: "Inter_700Bold" }]}>
          {value}
        </Text>
        {unit ? (
          <Text style={[styles.metricUnit, { color: colors.textTertiary, fontFamily: "Inter_400Regular" }]}>
            {unit}
          </Text>
        ) : null}
      </View>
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
  scrollContent: { paddingHorizontal: H_PAD },
  header: {
    fontSize: 23,
    marginBottom: 22,
    letterSpacing: -0.5,
    textAlign: "center",
  },
  timerCardShadow: {
    borderRadius: 24,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  timerCard: {
    borderRadius: 24,
    paddingVertical: 12,
    paddingHorizontal: 32,
    alignItems: "center",
    overflow: "hidden",
  },
  timerLabel: {
    fontSize: 12,
    letterSpacing: 2.5,
    marginBottom: 4,
    paddingBottom: 7,
  },
  timerText: {
    fontSize: 52,
    letterSpacing: -1,
    lineHeight: 60,
  },
  metricsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: CARD_GAP,
  },
  metricCardShadow: {
    width: CARD_WIDTH,
    borderRadius: 18,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  metricCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    overflow: "hidden",
  },
  metricLabel: { fontSize: 12, marginTop: 6 },
  metricValue: { fontSize: 24, marginTop: 2, lineHeight: 30 },
  metricUnit: { fontSize: 11, marginTop: 2 },
  disclaimer: {
    fontSize: 11,
    textAlign: "center",
    marginTop: 2,
    marginBottom: 8,
    lineHeight: 16,
  },
  avgCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    marginBottom: 8,
  },
  avgLabel: { flex: 1, fontSize: 14, marginLeft: 10 },
  avgValue: { fontSize: 16 },
  summaryCard: {
    borderRadius: 20,
    borderWidth: 1.5,
    padding: 20,
    marginTop: 8,
  },
  summaryHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  summaryTitle: { fontSize: 17, marginLeft: 8 },
  summaryStats: { flexDirection: "row", justifyContent: "space-between" },
  viewHistoryText: { fontSize: 14 },
  controls: {
    alignItems: "center",
    paddingVertical: 14,
  },
  startBtnInner: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 18,
    paddingHorizontal: 48,
    borderRadius: 50,
    elevation: 6,
  },
  iconBtn: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  runningControls: {
    flexDirection: "row",
    alignItems: "center",
  },
  runningControlsGap: { width: 16 },
  btnText: { fontSize: 18, color: "#fff", letterSpacing: -0.2, marginLeft: 10 },
});
