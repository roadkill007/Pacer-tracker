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
import { useJog } from "@/context/JogContext";
import { formatDistance, formatDuration } from "@/utils/format";
import {
  calcLbsLost,
  getAllTimeStats,
  getDayStats,
  getWeekStats,
  getWeeklyBarData,
} from "@/utils/stats";

const { width } = Dimensions.get("window");
const H_PAD = 20;
const CARD_GAP = 12;
const CARD_WIDTH = (width - H_PAD * 2 - CARD_GAP) / 2;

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
    activeTab === "today" ? todayStats : activeTab === "week" ? weekStats : allTimeStats;

  const maxDist = Math.max(...weeklyBars.map((b) => b.distanceKm), 0.1);
  const todayIdx = today.getDay();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: isWeb ? 83 : insets.top + 16,
            paddingBottom: isWeb ? 154 : insets.bottom + 120,
          },
        ]}
      >
        <Text style={[styles.header, { color: colors.text, fontFamily: "Inter_700Bold" }]}>
          Dashboard
        </Text>

        {/* Period Tabs */}
        <View style={[styles.tabBar, { backgroundColor: colors.surfaceSecondary, borderColor: colors.border }]}>
          {(["today", "week", "alltime"] as TabType[]).map((tab) => (
            <Pressable
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={[
                styles.tabBtn,
                activeTab === tab && { backgroundColor: colors.surface },
              ]}
            >
              <Text
                style={[
                  styles.tabText,
                  {
                    color: activeTab === tab ? colors.text : colors.textSecondary,
                    fontFamily: activeTab === tab ? "Inter_600SemiBold" : "Inter_400Regular",
                  },
                ]}
              >
                {tab === "today" ? "Today" : tab === "week" ? "This Week" : "All Time"}
              </Text>
            </Pressable>
          ))}
        </View>

        {activeStats.totalSessions === 0 ? (
          <View style={[styles.emptyState, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name="fitness-outline" size={40} color={colors.textTertiary} />
            <Text style={[styles.emptyTitle, { color: colors.textSecondary, fontFamily: "Inter_600SemiBold" }]}>
              No sessions yet
            </Text>
            <Text style={[styles.emptyText, { color: colors.textTertiary, fontFamily: "Inter_400Regular" }]}>
              Start a jog to see your stats here
            </Text>
          </View>
        ) : (
          <>
            {/* Stats Grid — 3 rows × 2 cols, explicit margins */}
            <View style={styles.statsRow}>
              <StatCard icon="timer-outline" label="Total Time" value={formatDuration(activeStats.totalDurationSeconds)} colors={colors} />
              <StatCard icon="map-outline" label="Distance" value={formatDistance(activeStats.totalDistanceMeters)} colors={colors} />
            </View>
            <View style={styles.statsRow}>
              <StatCard icon="flame-outline" label="Calories" value={`${activeStats.totalCalories}`} unit="kcal" colors={colors} highlight />
              <StatCard icon="footsteps-outline" label="Steps" value={activeStats.totalSteps.toLocaleString()} colors={colors} />
            </View>
            <View style={styles.statsRow}>
              <StatCard icon="speedometer-outline" label="Avg Speed" value={`${activeStats.avgSpeedKmh}`} unit="km/h" colors={colors} />
              <StatCard icon="trending-up-outline" label="Sessions" value={`${activeStats.totalSessions}`} colors={colors} />
            </View>

            {/* Pounds Lost Banner */}
            <View style={[styles.lbsBannerShadow, { shadowColor: colors.accent }]}>
              <View style={styles.lbsBanner}>
                <LinearGradient
                  colors={["#3B82F6", "#1D4ED8"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={StyleSheet.absoluteFill}
                />
                <View style={styles.lbsBannerLeft}>
                  <Text style={[styles.lbsBannerLabel, { fontFamily: "Inter_500Medium" }]}>
                    Pounds Lost
                  </Text>
                  <Text style={[styles.lbsBannerValue, { fontFamily: "Inter_700Bold" }]}>
                    {activeStats.totalLbsLost} lbs
                  </Text>
                  <Text style={[styles.lbsBannerSub, { fontFamily: "Inter_400Regular" }]}>
                    {(activeStats.totalDistanceMeters / 1000).toFixed(1)} km × 62.1 ÷ 3,500
                  </Text>
                </View>
                <Ionicons name="scale-outline" size={40} color="rgba(255,255,255,0.85)" />
              </View>
            </View>
          </>
        )}

        {/* Weekly Chart */}
        <View style={[styles.chartSection, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.chartTitle, { color: colors.text, fontFamily: "Inter_600SemiBold" }]}>
            Weekly Distance
          </Text>
          <View style={styles.chart}>
            {weeklyBars.map((bar, i) => {
              const isToday = i === todayIdx;
              const barH = maxDist > 0 ? (bar.distanceKm / maxDist) * 88 : 0;
              return (
                <View key={bar.day} style={styles.barGroup}>
                  <Text style={[styles.barValue, { color: colors.textTertiary, fontFamily: "Inter_400Regular" }]}>
                    {bar.distanceKm > 0 ? bar.distanceKm.toFixed(1) : ""}
                  </Text>
                  <View style={styles.barWrapper}>
                    {bar.distanceKm > 0 ? (
                      <LinearGradient
                        colors={isToday ? ["#3B82F6", "#2563EB"] : [colors.accent + "60", colors.accent + "30"]}
                        style={[styles.bar, { height: Math.max(barH, 4), borderRadius: 6 }]}
                      />
                    ) : (
                      <View style={[styles.bar, { height: 4, borderRadius: 6, backgroundColor: colors.border }]} />
                    )}
                  </View>
                  <Text
                    style={[
                      styles.barDay,
                      { color: isToday ? colors.accent : colors.textSecondary, fontFamily: isToday ? "Inter_700Bold" : "Inter_400Regular" },
                    ]}
                  >
                    {bar.day}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Pace Card */}
        {activeStats.avgPaceMinKm > 0 && (
          <View style={[styles.paceCardShadow, { shadowColor: colors.accent }]}>
            <View style={styles.paceCard}>
              <LinearGradient
                colors={["#2563EB", "#1D4ED8"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={StyleSheet.absoluteFill}
              />
              <View>
                <Text style={[styles.paceLabel, { color: "rgba(255,255,255,0.75)", fontFamily: "Inter_500Medium" }]}>
                  Average Pace
                </Text>
                <Text style={[styles.paceValue, { color: "#fff", fontFamily: "Inter_700Bold" }]}>
                  {activeStats.avgPaceMinKm.toFixed(1)} min/km
                </Text>
              </View>
              <Ionicons name="stopwatch-outline" size={36} color="rgba(255,255,255,0.8)" />
            </View>
          </View>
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
    <View style={[styles.statCardShadow, { shadowColor: colors.cardShadow }]}>
      <View
        style={[
          styles.statCard,
          {
            backgroundColor: highlight ? colors.accent + "10" : colors.surface,
            borderColor: highlight ? colors.accent + "35" : colors.border,
          },
        ]}
      >
        <Ionicons name={icon} size={20} color={highlight ? colors.accent : colors.textSecondary} />
        <Text style={[styles.statLabel, { color: colors.textSecondary, fontFamily: "Inter_500Medium" }]}>
          {label}
        </Text>
        <Text style={[styles.statValue, { color: highlight ? colors.accent : colors.text, fontFamily: "Inter_700Bold" }]}>
          {value}
          {unit ? (
            <Text style={[styles.statUnit, { color: colors.textTertiary, fontFamily: "Inter_400Regular" }]}>
              {" "}{unit}
            </Text>
          ) : null}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingHorizontal: H_PAD },
  header: {
    fontSize: 28,
    marginBottom: 20,
    letterSpacing: -0.5,
  },
  tabBar: {
    flexDirection: "row",
    borderRadius: 14,
    borderWidth: 1,
    padding: 4,
    marginBottom: 18,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: "center",
  },
  tabText: { fontSize: 13 },
  emptyState: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 36,
    alignItems: "center",
    marginBottom: 18,
  },
  emptyTitle: { fontSize: 16, marginTop: 8 },
  emptyText: { fontSize: 14, textAlign: "center", marginTop: 4 },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: CARD_GAP,
  },
  statCardShadow: {
    width: CARD_WIDTH,
    borderRadius: 18,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  statCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    overflow: "hidden",
  },
  statLabel: { fontSize: 12, marginTop: 6 },
  statValue: { fontSize: 22, marginTop: 2, lineHeight: 28 },
  statUnit: { fontSize: 13 },
  lbsBannerShadow: {
    borderRadius: 20,
    marginBottom: 16,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
  },
  lbsBanner: {
    borderRadius: 20,
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    overflow: "hidden",
  },
  lbsBannerLeft: { flex: 1 },
  lbsBannerLabel: {
    fontSize: 12,
    color: "rgba(255,255,255,0.75)",
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  lbsBannerValue: {
    fontSize: 36,
    color: "#FFFFFF",
    letterSpacing: -1,
    lineHeight: 42,
  },
  lbsBannerSub: {
    fontSize: 11,
    color: "rgba(255,255,255,0.6)",
    marginTop: 4,
  },
  chartSection: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  chartTitle: { fontSize: 15, marginBottom: 16 },
  chart: { flexDirection: "row", alignItems: "flex-end", height: 130 },
  barGroup: { flex: 1, alignItems: "center" },
  barValue: { fontSize: 9, height: 14 },
  barWrapper: { flex: 1, justifyContent: "flex-end", width: "55%" },
  bar: { width: "100%" },
  barDay: { fontSize: 10, marginTop: 4 },
  paceCardShadow: {
    borderRadius: 20,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
  },
  paceCard: {
    borderRadius: 20,
    padding: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    overflow: "hidden",
  },
  paceLabel: { fontSize: 13, marginBottom: 4 },
  paceValue: { fontSize: 26, letterSpacing: -0.5, lineHeight: 32 },
});
