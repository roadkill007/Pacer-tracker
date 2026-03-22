import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useMemo, useState } from "react";
import {
  Dimensions,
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
import { formatDistance, formatDuration } from "@/utils/format";
import {
  getAllTimeStats,
  getDayStats,
  getWeekStats,
  getWeeklyBarData,
} from "@/utils/stats";

const { width } = Dimensions.get("window");

type TabType = "today" | "week" | "alltime";

export default function DashboardScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const colors = isDark ? Colors.dark : Colors.light;
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";

  const { sessions } = useJog();
  const [activeTab, setActiveTab] = useState<TabType>("week");

  const today = new Date();
  const todayStats = useMemo(() => getDayStats(sessions, today), [sessions]);
  const weekStats = useMemo(() => getWeekStats(sessions, today), [sessions]);
  const allTimeStats = useMemo(() => getAllTimeStats(sessions), [sessions]);
  const weeklyBars = useMemo(() => getWeeklyBarData(sessions, today), [sessions]);

  const activeStats =
    activeTab === "today"
      ? todayStats
      : activeTab === "week"
      ? weekStats
      : allTimeStats;

  const maxDist = Math.max(...weeklyBars.map((b) => b.distanceKm), 0.1);
  const todayIdx = today.getDay();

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

      {/* Orbs */}
      <View
        pointerEvents="none"
        style={[
          styles.orb,
          {
            top: isWeb ? webTopPad + 40 : insets.top + 40,
            right: -80,
            backgroundColor: isDark
              ? "rgba(96,165,250,0.12)"
              : "rgba(160,190,240,0.35)",
            width: 240,
            height: 240,
          },
        ]}
      />
      <View
        pointerEvents="none"
        style={[
          styles.orb,
          {
            bottom: 200,
            left: -60,
            backgroundColor: isDark
              ? "rgba(167,139,250,0.1)"
              : "rgba(180,160,240,0.28)",
            width: 200,
            height: 200,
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
            paddingBottom: isWeb ? webBottomPad + 120 : insets.bottom + 120,
          },
        ]}
      >
        <Text style={[styles.header, { fontFamily: "Inter_700Bold" }]}>
          Dashboard
        </Text>

        {/* Period Tabs */}
        <GlassCard intensity={40} borderRadius={14} style={styles.tabBar}>
          {(["today", "week", "alltime"] as TabType[]).map((tab) => (
            <Pressable
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={[styles.tabBtn]}
            >
              {activeTab === tab && (
                <LinearGradient
                  colors={["rgba(255,255,255,0.4)", "rgba(255,255,255,0.2)"]}
                  style={[StyleSheet.absoluteFill, { borderRadius: 10 }]}
                />
              )}
              <Text
                style={[
                  styles.tabText,
                  {
                    color:
                      activeTab === tab ? colors.text : colors.textSecondary,
                    fontFamily:
                      activeTab === tab
                        ? "Inter_600SemiBold"
                        : "Inter_400Regular",
                  },
                ]}
              >
                {tab === "today"
                  ? "Today"
                  : tab === "week"
                  ? "This Week"
                  : "All Time"}
              </Text>
            </Pressable>
          ))}
        </GlassCard>

        {activeStats.totalSessions === 0 ? (
          <GlassCard intensity={40} borderRadius={20} style={styles.emptyState}>
            <Ionicons
              name="fitness-outline"
              size={40}
              color={colors.textTertiary}
            />
            <Text
              style={[
                styles.emptyTitle,
                { color: colors.textSecondary, fontFamily: "Inter_600SemiBold" },
              ]}
            >
              No sessions yet
            </Text>
            <Text
              style={[
                styles.emptyText,
                { color: colors.textTertiary, fontFamily: "Inter_400Regular" },
              ]}
            >
              Start a jog to see your stats here
            </Text>
          </GlassCard>
        ) : (
          <View style={styles.statsGrid}>
            <StatCard
              icon="timer-outline"
              label="Total Time"
              value={formatDuration(activeStats.totalDurationSeconds)}
              colors={colors}
            />
            <StatCard
              icon="map-outline"
              label="Distance"
              value={formatDistance(activeStats.totalDistanceMeters)}
              colors={colors}
            />
            <StatCard
              icon="flame-outline"
              label="Calories"
              value={`${activeStats.totalCalories}`}
              unit="kcal"
              colors={colors}
              highlight
            />
            <StatCard
              icon="footsteps-outline"
              label="Steps"
              value={activeStats.totalSteps.toLocaleString()}
              colors={colors}
            />
            <StatCard
              icon="speedometer-outline"
              label="Avg Speed"
              value={`${activeStats.avgSpeedKmh}`}
              unit="km/h"
              colors={colors}
            />
            <StatCard
              icon="trending-up-outline"
              label="Sessions"
              value={`${activeStats.totalSessions}`}
              colors={colors}
            />
          </View>
        )}

        {/* Weekly Bar Chart */}
        <GlassCard
          intensity={45}
          borderRadius={22}
          style={styles.chartSection}
        >
          <Text
            style={[
              styles.chartTitle,
              { color: colors.text, fontFamily: "Inter_600SemiBold" },
            ]}
          >
            Weekly Distance
          </Text>
          <View style={styles.chart}>
            {weeklyBars.map((bar, i) => {
              const isToday = i === todayIdx;
              const barH = maxDist > 0 ? (bar.distanceKm / maxDist) * 88 : 0;
              return (
                <View key={bar.day} style={styles.barGroup}>
                  <Text
                    style={[
                      styles.barValue,
                      {
                        color: colors.textTertiary,
                        fontFamily: "Inter_400Regular",
                      },
                    ]}
                  >
                    {bar.distanceKm > 0 ? bar.distanceKm.toFixed(1) : ""}
                  </Text>
                  <View style={styles.barWrapper}>
                    {bar.distanceKm > 0 ? (
                      <LinearGradient
                        colors={
                          isToday
                            ? ["#FF7A45", "#FF5E1F"]
                            : ["rgba(255,255,255,0.5)", "rgba(255,255,255,0.2)"]
                        }
                        style={[
                          styles.bar,
                          {
                            height: Math.max(barH, 4),
                            borderRadius: 6,
                          },
                        ]}
                      />
                    ) : (
                      <View
                        style={[
                          styles.bar,
                          {
                            height: 4,
                            borderRadius: 6,
                            backgroundColor: "rgba(255,255,255,0.12)",
                          },
                        ]}
                      />
                    )}
                  </View>
                  <Text
                    style={[
                      styles.barDay,
                      {
                        color: isToday ? "#FF5E1F" : colors.textSecondary,
                        fontFamily: isToday
                          ? "Inter_700Bold"
                          : "Inter_400Regular",
                      },
                    ]}
                  >
                    {bar.day}
                  </Text>
                </View>
              );
            })}
          </View>
        </GlassCard>

        {/* Pace Card */}
        {activeStats.avgPaceMinKm > 0 && (
          <GlassCard
            intensity={55}
            borderRadius={22}
            style={styles.paceCard}
          >
            <LinearGradient
              colors={["rgba(255,94,31,0.22)", "rgba(255,94,31,0.06)"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <View>
              <Text
                style={[
                  styles.paceLabel,
                  { color: colors.textSecondary, fontFamily: "Inter_500Medium" },
                ]}
              >
                Average Pace
              </Text>
              <Text
                style={[
                  styles.paceValue,
                  { color: colors.text, fontFamily: "Inter_700Bold" },
                ]}
              >
                {activeStats.avgPaceMinKm.toFixed(1)} min/km
              </Text>
            </View>
            <Ionicons
              name="stopwatch-outline"
              size={36}
              color="rgba(255,94,31,0.8)"
            />
          </GlassCard>
        )}
      </ScrollView>
    </View>
  );
}

function StatCard({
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
  unit?: string;
  colors: typeof Colors.light;
  highlight?: boolean;
}) {
  return (
    <GlassCard
      intensity={highlight ? 60 : 42}
      borderRadius={18}
      style={[
        styles.statCard,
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
          styles.statLabel,
          { color: colors.textSecondary, fontFamily: "Inter_500Medium" },
        ]}
      >
        {label}
      </Text>
      <Text
        style={[
          styles.statValue,
          {
            color: highlight ? "#FF5E1F" : colors.text,
            fontFamily: "Inter_700Bold",
          },
        ]}
      >
        {value}
        {unit ? (
          <Text
            style={[
              styles.statUnit,
              { color: colors.textTertiary, fontFamily: "Inter_400Regular" },
            ]}
          >
            {" "}
            {unit}
          </Text>
        ) : null}
      </Text>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  orb: {
    position: "absolute",
    borderRadius: 999,
  },
  scrollContent: { paddingHorizontal: 20 },
  header: {
    fontSize: 28,
    color: "#FFFFFF",
    marginBottom: 20,
    letterSpacing: -0.5,
  },
  tabBar: {
    flexDirection: "row",
    padding: 4,
    marginBottom: 18,
    gap: 4,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: "center",
    overflow: "hidden",
  },
  tabText: {
    fontSize: 13,
  },
  emptyState: {
    padding: 36,
    alignItems: "center",
    gap: 8,
    marginBottom: 18,
  },
  emptyTitle: {
    fontSize: 16,
    marginTop: 8,
  },
  emptyText: {
    fontSize: 14,
    textAlign: "center",
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 18,
  },
  statCard: {
    width: (width - 52) / 2,
    padding: 16,
    gap: 6,
    overflow: "hidden",
  },
  statLabel: {
    fontSize: 12,
  },
  statValue: {
    fontSize: 22,
  },
  statUnit: {
    fontSize: 13,
  },
  chartSection: {
    padding: 18,
    marginBottom: 16,
    overflow: "hidden",
  },
  chartTitle: {
    fontSize: 15,
    marginBottom: 16,
  },
  chart: {
    flexDirection: "row",
    alignItems: "flex-end",
    height: 130,
  },
  barGroup: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  barValue: {
    fontSize: 9,
    height: 14,
  },
  barWrapper: {
    flex: 1,
    justifyContent: "flex-end",
    width: "55%",
  },
  bar: {
    width: "100%",
  },
  barDay: {
    fontSize: 10,
    marginTop: 4,
  },
  paceCard: {
    padding: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    overflow: "hidden",
  },
  paceLabel: {
    fontSize: 13,
    marginBottom: 4,
  },
  paceValue: {
    fontSize: 26,
    letterSpacing: -0.5,
  },
});
