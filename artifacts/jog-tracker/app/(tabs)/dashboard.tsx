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
            paddingTop: isWeb ? webTopPad + 16 : insets.top + 16,
            paddingBottom: isWeb ? webBottomPad + 120 : insets.bottom + 120,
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
                activeTab === tab && { backgroundColor: colors.surface, shadowColor: colors.cardShadow },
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
            <View style={styles.statsGrid}>
              <StatCard icon="timer-outline" label="Total Time" value={formatDuration(activeStats.totalDurationSeconds)} colors={colors} />
              <StatCard icon="map-outline" label="Distance" value={formatDistance(activeStats.totalDistanceMeters)} colors={colors} />
              <StatCard icon="flame-outline" label="Calories" value={`${activeStats.totalCalories}`} unit="kcal" colors={colors} highlight />
              <StatCard icon="footsteps-outline" label="Steps" value={activeStats.totalSteps.toLocaleString()} colors={colors} />
              <StatCard icon="speedometer-outline" label="Avg Speed" value={`${activeStats.avgSpeedKmh}`} unit="km/h" colors={colors} />
              <StatCard icon="trending-up-outline" label="Sessions" value={`${activeStats.totalSessions}`} colors={colors} />
              <StatCard icon="barbell-outline" label="Lbs Lost" value={`${activeStats.totalLbsLost}`} unit="lbs" colors={colors} highlight />
            </View>

            {/* Pounds Lost Feature Banner */}
            <View style={[styles.lbsBanner, { backgroundColor: colors.accent, shadowColor: colors.accent }]}>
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
              <View style={styles.lbsBannerIcon}>
                <Ionicons name="scale-outline" size={40} color="rgba(255,255,255,0.85)" />
              </View>
            </View>
          </>
        )}

        {/* Weekly Chart */}
        <View style={[styles.chartSection, { backgroundColor: colors.surface, borderColor: colors.border, shadowColor: colors.cardShadow }]}>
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
          <View style={[styles.paceCard, { backgroundColor: colors.accent, shadowColor: "#FF5E1F" }]}>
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
    <View
      style={[
        styles.statCard,
        {
          backgroundColor: highlight ? colors.accent + "10" : colors.surface,
          borderColor: highlight ? colors.accent + "35" : colors.border,
          shadowColor: colors.cardShadow,
        },
      ]}
    >
      <Ionicons name={icon as keyof typeof Ionicons.glyphMap} size={20} color={highlight ? colors.accent : colors.textSecondary} />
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
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingHorizontal: 20 },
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
    gap: 4,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: "center",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 1,
  },
  tabText: { fontSize: 13 },
  emptyState: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 36,
    alignItems: "center",
    gap: 8,
    marginBottom: 18,
  },
  emptyTitle: { fontSize: 16, marginTop: 8 },
  emptyText: { fontSize: 14, textAlign: "center" },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 18,
  },
  statCard: {
    width: (width - 52) / 2,
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    gap: 6,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 2,
  },
  statLabel: { fontSize: 12 },
  statValue: { fontSize: 22 },
  statUnit: { fontSize: 13 },
  chartSection: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    marginBottom: 16,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 2,
  },
  chartTitle: { fontSize: 15, marginBottom: 16 },
  chart: { flexDirection: "row", alignItems: "flex-end", height: 130 },
  barGroup: { flex: 1, alignItems: "center", gap: 4 },
  barValue: { fontSize: 9, height: 14 },
  barWrapper: { flex: 1, justifyContent: "flex-end", width: "55%" },
  bar: { width: "100%" },
  barDay: { fontSize: 10, marginTop: 4 },
  paceCard: {
    borderRadius: 20,
    padding: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
  },
  paceLabel: { fontSize: 13, marginBottom: 4 },
  paceValue: { fontSize: 26, letterSpacing: -0.5 },
  lbsBanner: {
    borderRadius: 20,
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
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
  },
  lbsBannerSub: {
    fontSize: 11,
    color: "rgba(255,255,255,0.6)",
    marginTop: 4,
  },
  lbsBannerIcon: {
    marginLeft: 16,
  },
});
