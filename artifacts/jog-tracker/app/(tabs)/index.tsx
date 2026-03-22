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
import { GlassCard } from "@/components/GlassCard";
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
          Animated.timing(pulseAnim, {
            toValue: PULSE_MAX,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: PULSE_MIN,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      );
      pulseRef.current.start();
    } else {
      pulseRef.current?.stop();
      Animated.timing(pulseAnim, {
        toValue: 1,
        duration: 300,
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

  const gradientColors = isDark
    ? (["#0D1117", "#0F172A", "#1A0A2E"] as const)
    : (["#BCCDE0", "#C8D6E8", "#D6DFF0"] as const);

  const webTopPad = isWeb ? 67 : 0;
  const webBottomPad = isWeb ? 34 : 0;

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 0.8, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Decorative orbs */}
      <View
        pointerEvents="none"
        style={[
          styles.orb,
          {
            top: isWeb ? webTopPad + 60 : insets.top + 60,
            left: -60,
            backgroundColor: isDark
              ? "rgba(120,80,200,0.18)"
              : "rgba(140,160,220,0.35)",
            width: 220,
            height: 220,
          },
        ]}
      />
      <View
        pointerEvents="none"
        style={[
          styles.orb,
          {
            top: isWeb ? webTopPad + 180 : insets.top + 200,
            right: -80,
            backgroundColor: isDark
              ? "rgba(255,94,31,0.12)"
              : "rgba(255,120,60,0.18)",
            width: 260,
            height: 260,
          },
        ]}
      />

      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: isWeb ? webTopPad + 16 : insets.top + 16,
            paddingBottom: isWeb ? webBottomPad + 130 : insets.bottom + 130,
          },
        ]}
      >
        {/* Header */}
        <Text style={[styles.header, { fontFamily: "Inter_700Bold" }]}>
          JogTracker
        </Text>

        {/* Big Timer */}
        <Animated.View
          style={[styles.timerContainer, { transform: [{ scale: pulseAnim }] }]}
        >
          <GlassCard
            intensity={isRunning ? 70 : 50}
            borderRadius={28}
            style={styles.timerCard}
          >
            {isRunning && (
              <LinearGradient
                colors={["rgba(255,94,31,0.25)", "rgba(255,94,31,0.05)"]}
                style={StyleSheet.absoluteFill}
              />
            )}
            <View style={styles.timerStatusRow}>
              {isRunning && (
                <View style={[styles.liveIndicator, { backgroundColor: "#FF5E1F" }]} />
              )}
              <Text
                style={[
                  styles.timerLabel,
                  { fontFamily: "Inter_500Medium", color: colors.textSecondary },
                ]}
              >
                {isRunning ? "RUNNING" : isPaused ? "PAUSED" : "READY"}
              </Text>
            </View>
            <Text style={[styles.timerText, { fontFamily: "Inter_700Bold", color: colors.text }]}>
              {formatDuration(elapsedSeconds)}
            </Text>
          </GlassCard>
        </Animated.View>

        {/* Metrics Grid */}
        <View style={styles.metricsGrid}>
          <MetricCard
            icon="speedometer-outline"
            label="Speed"
            value={formatSpeed(currentSpeedKmh)}
            unit="km/h"
            colors={colors}
            isDark={isDark}
            highlight
          />
          <MetricCard
            icon="footsteps-outline"
            label="Steps"
            value={steps.toLocaleString()}
            unit="steps"
            colors={colors}
            isDark={isDark}
          />
          <MetricCard
            icon="map-outline"
            label="Distance"
            value={formatDistance(distanceMeters)}
            unit=""
            colors={colors}
            isDark={isDark}
          />
          <MetricCard
            icon="flame-outline"
            label="Calories"
            value={liveCalories.toString()}
            unit="kcal"
            colors={colors}
            isDark={isDark}
          />
        </View>

        {/* Avg Speed strip */}
        {!isIdle && (
          <GlassCard intensity={40} borderRadius={16} style={styles.avgCard}>
            <Ionicons name="analytics-outline" size={18} color={colors.textSecondary} />
            <Text style={[styles.avgLabel, { color: colors.textSecondary, fontFamily: "Inter_500Medium" }]}>
              Avg Speed
            </Text>
            <Text style={[styles.avgValue, { color: colors.text, fontFamily: "Inter_700Bold" }]}>
              {formatSpeed(avgSpeedKmh)} km/h
            </Text>
          </GlassCard>
        )}

        {/* Post-Session Summary */}
        {showSummary && lastSavedSession && (
          <GlassCard intensity={65} borderRadius={22} style={styles.summaryCard}>
            <LinearGradient
              colors={["rgba(255,94,31,0.2)", "rgba(255,94,31,0.05)"]}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.summaryHeader}>
              <Ionicons name="checkmark-circle" size={22} color="#FF5E1F" />
              <Text style={[styles.summaryTitle, { color: colors.text, fontFamily: "Inter_700Bold" }]}>
                Session Saved!
              </Text>
            </View>
            <View style={styles.summaryStats}>
              <SummaryStat
                label="Time"
                value={formatDuration(lastSavedSession.durationSeconds)}
                colors={colors}
              />
              <SummaryStat
                label="Distance"
                value={formatDistance(lastSavedSession.distanceMeters)}
                colors={colors}
              />
              <SummaryStat
                label="Calories"
                value={`${lastSavedSession.calories} kcal`}
                colors={colors}
              />
            </View>
            <Pressable
              onPress={() => {
                setShowSummary(false);
                router.push("/history");
              }}
              style={({ pressed }) => [
                styles.viewHistoryBtn,
                { opacity: pressed ? 0.65 : 1 },
              ]}
            >
              <Text style={[styles.viewHistoryText, { fontFamily: "Inter_600SemiBold" }]}>
                View History →
              </Text>
            </Pressable>
          </GlassCard>
        )}
      </ScrollView>

      {/* Control Buttons */}
      <View
        style={[
          styles.controls,
          {
            paddingBottom: isWeb ? webBottomPad + 84 : insets.bottom + 100,
          },
        ]}
      >
        {isIdle && (
          <Pressable
            onPress={handleStart}
            style={({ pressed }) => [
              styles.startBtn,
              { opacity: pressed ? 0.85 : 1 },
            ]}
          >
            <LinearGradient
              colors={["#FF7A45", "#FF5E1F", "#E04A10"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.startBtnInner}
            >
              <Ionicons name="play" size={26} color="#fff" />
              <Text style={[styles.btnText, { fontFamily: "Inter_700Bold" }]}>
                Start
              </Text>
            </LinearGradient>
          </Pressable>
        )}

        {isRunning && (
          <View style={styles.runningControls}>
            <Pressable
              onPress={handlePause}
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
            >
              <GlassCard
                intensity={60}
                borderRadius={50}
                style={styles.iconBtn}
              >
                <Ionicons name="pause" size={24} color={colors.text} />
              </GlassCard>
            </Pressable>
            <Pressable
              onPress={handleStop}
              style={({ pressed }) => [
                styles.stopBtn,
                { opacity: pressed ? 0.85 : 1 },
              ]}
            >
              <LinearGradient
                colors={["#F87171", "#EF4444", "#DC2626"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.startBtnInner}
              >
                <Ionicons name="stop" size={22} color="#fff" />
                <Text style={[styles.btnText, { fontFamily: "Inter_700Bold" }]}>
                  Stop
                </Text>
              </LinearGradient>
            </Pressable>
          </View>
        )}

        {isPaused && (
          <View style={styles.runningControls}>
            <Pressable
              onPress={handleStart}
              style={({ pressed }) => [
                styles.startBtn,
                { opacity: pressed ? 0.85 : 1 },
              ]}
            >
              <LinearGradient
                colors={["#FF7A45", "#FF5E1F", "#E04A10"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.startBtnInner}
              >
                <Ionicons name="play" size={22} color="#fff" />
                <Text style={[styles.btnText, { fontFamily: "Inter_700Bold" }]}>
                  Resume
                </Text>
              </LinearGradient>
            </Pressable>
            <Pressable
              onPress={handleStop}
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
            >
              <GlassCard
                intensity={60}
                borderRadius={50}
                style={[styles.iconBtn, { borderColor: "rgba(239,68,68,0.5)" }]}
              >
                <Ionicons name="stop" size={24} color="#EF4444" />
              </GlassCard>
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
  isDark,
  highlight,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  unit: string;
  colors: typeof Colors.light;
  isDark: boolean;
  highlight?: boolean;
}) {
  return (
    <GlassCard
      intensity={highlight ? 65 : 45}
      borderRadius={18}
      style={[
        styles.metricCard,
        highlight && { borderColor: "rgba(255,94,31,0.45)" },
      ]}
    >
      {highlight && (
        <LinearGradient
          colors={["rgba(255,94,31,0.18)", "rgba(255,94,31,0.04)"]}
          style={StyleSheet.absoluteFill}
        />
      )}
      <Ionicons
        name={icon}
        size={20}
        color={highlight ? "#FF5E1F" : colors.textSecondary}
      />
      <Text
        style={[
          styles.metricLabel,
          {
            color: colors.textSecondary,
            fontFamily: "Inter_500Medium",
          },
        ]}
      >
        {label}
      </Text>
      <Text
        style={[
          styles.metricValue,
          {
            color: highlight ? "#FF5E1F" : colors.text,
            fontFamily: "Inter_700Bold",
          },
        ]}
      >
        {value}
      </Text>
      {unit ? (
        <Text
          style={[
            styles.metricUnit,
            { color: colors.textTertiary, fontFamily: "Inter_400Regular" },
          ]}
        >
          {unit}
        </Text>
      ) : null}
    </GlassCard>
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
      <Text
        style={[
          styles.summaryStatLabel,
          { color: colors.textSecondary, fontFamily: "Inter_500Medium" },
        ]}
      >
        {label}
      </Text>
      <Text
        style={[
          styles.summaryStatValue,
          { color: colors.text, fontFamily: "Inter_700Bold" },
        ]}
      >
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  orb: {
    position: "absolute",
    borderRadius: 999,
  },
  scrollContent: {
    paddingHorizontal: 20,
  },
  header: {
    fontSize: 28,
    color: "#FFFFFF",
    marginBottom: 22,
    letterSpacing: -0.5,
  },
  timerContainer: {
    marginBottom: 18,
  },
  timerCard: {
    padding: 32,
    alignItems: "center",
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
  },
  timerLabel: {
    fontSize: 12,
    letterSpacing: 2.5,
  },
  timerText: {
    fontSize: 58,
    letterSpacing: -2,
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 12,
  },
  metricCard: {
    width: "47.5%",
    padding: 16,
    gap: 4,
    overflow: "hidden",
  },
  metricLabel: {
    fontSize: 12,
    marginTop: 4,
  },
  metricValue: {
    fontSize: 24,
    marginTop: 2,
  },
  metricUnit: {
    fontSize: 11,
  },
  avgCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 14,
    marginTop: 4,
    marginBottom: 4,
  },
  avgLabel: {
    flex: 1,
    fontSize: 14,
  },
  avgValue: {
    fontSize: 16,
    color: "#FFFFFF",
  },
  summaryCard: {
    padding: 20,
    marginTop: 16,
    overflow: "hidden",
  },
  summaryHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
  summaryTitle: {
    fontSize: 17,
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
    fontSize: 14,
  },
  viewHistoryBtn: {
    marginTop: 14,
    alignSelf: "flex-end",
  },
  viewHistoryText: {
    fontSize: 14,
    color: "#FF5E1F",
  },
  controls: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  startBtn: {},
  startBtnInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 18,
    paddingHorizontal: 48,
    borderRadius: 50,
    shadowColor: "#FF5E1F",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 8,
  },
  stopBtn: {},
  iconBtn: {
    padding: 18,
    width: 60,
    height: 60,
    alignItems: "center",
    justifyContent: "center",
  },
  runningControls: {
    flexDirection: "row",
    gap: 16,
    alignItems: "center",
  },
  btnText: {
    fontSize: 18,
    color: "#fff",
    letterSpacing: -0.2,
  },
});
