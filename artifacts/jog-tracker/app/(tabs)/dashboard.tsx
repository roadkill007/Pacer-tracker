import { Ionicons } from "@expo/vector-icons";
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
import {
  formatDistance,
  formatDuration,
} from "@/utils/format";
import {
  getAllTimeStats,
  getDayStats,
  getWeekStats,
  getWeeklyBarData,
} from "@/utils/stats";

const { width } = Dimensions.get("window");
const CHART_WIDTH = width - 40;
const BAR_GROUP_WIDTH = CHART_WIDTH / 7;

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

  const webTopPad = isWeb ? 67 : 0;
  const webBottomPad = isWeb ? 34 : 0;

  const todayIdx = today.getDay();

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
        <Text style={[styles.header, { color: colors.text, fontFamily: "Inter_700Bold" }]}>
          Dashboard
        </Text>

        {/* Period Tabs */}
        <View style={[styles.tabBar, { backgroundColor: colors.surfaceSecondary }]}>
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
                    fontFamily: activeTab === tab ? "Inter_600SemiBold" : "Inter_500Medium",
                  },
                ]}
              >
                {tab === "today" ? "Today" : tab === "week" ? "This Week" : "All Time"}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Stats Grid */}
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
          </>
        )}

        {/* Weekly Bar Chart */}
        <View style={[styles.chartSection, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.chartTitle, { color: colors.text, fontFamily: "Inter_600SemiBold" }]}>
            Weekly Distance
          </Text>
          <View style={styles.chart}>
            {weeklyBars.map((bar, i) => {
              const isToday = i === todayIdx;
              const barH = maxDist > 0 ? (bar.distanceKm / maxDist) * 90 : 0;
              return (
                <View key={bar.day} style={styles.barGroup}>
                  <Text style={[styles.barValue, { color: colors.textTertiary, fontFamily: "Inter_400Regular" }]}>
                    {bar.distanceKm > 0 ? `${bar.distanceKm.toFixed(1)}` : ""}
                  </Text>
                  <View style={styles.barWrapper}>
                    <View
                      style={[
                        styles.bar,
                        {
                          height: Math.max(barH, 4),
                          backgroundColor: isToday ? colors.accent : bar.distanceKm > 0 ? colors.accent + "60" : colors.surfaceSecondary,
                          borderRadius: 6,
                        },
                      ]}
                    />
                  </View>
                  <Text
                    style={[
                      styles.barDay,
                      {
                        color: isToday ? colors.accent : colors.textSecondary,
                        fontFamily: isToday ? "Inter_700Bold" : "Inter_400Regular",
                      },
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
          <View style={[styles.paceCard, { backgroundColor: colors.accent }]}>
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
          backgroundColor: highlight ? colors.accent + "12" : colors.surface,
          borderColor: highlight ? colors.accent + "30" : colors.border,
        },
      ]}
    >
      <Ionicons
        name={icon}
        size={22}
        color={highlight ? colors.accent : colors.textSecondary}
      />
      <Text style={[styles.statLabel, { color: colors.textSecondary, fontFamily: "Inter_500Medium" }]}>
        {label}
      </Text>
      <Text style={[styles.statValue, { color: highlight ? colors.accent : colors.text, fontFamily: "Inter_700Bold" }]}>
        {value}
        {unit && (
          <Text style={[styles.statUnit, { color: colors.textTertiary }]}> {unit}</Text>
        )}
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
  },
  tabBar: {
    flexDirection: "row",
    borderRadius: 12,
    padding: 4,
    marginBottom: 20,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 9,
    alignItems: "center",
  },
  tabText: {
    fontSize: 13,
  },
  emptyState: {
    borderRadius: 18,
    padding: 32,
    alignItems: "center",
    borderWidth: 1,
    gap: 8,
    marginBottom: 20,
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
    marginBottom: 20,
  },
  statCard: {
    width: (width - 52) / 2,
    borderRadius: 16,
    padding: 16,
    gap: 6,
    borderWidth: 1,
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
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
  },
  chartTitle: {
    fontSize: 15,
    marginBottom: 16,
  },
  chart: {
    flexDirection: "row",
    alignItems: "flex-end",
    height: 130,
    gap: 0,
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
    width: "60%",
  },
  bar: {
    width: "100%",
  },
  barDay: {
    fontSize: 10,
    marginTop: 4,
  },
  paceCard: {
    borderRadius: 18,
    padding: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  paceLabel: {
    fontSize: 13,
    marginBottom: 4,
  },
  paceValue: {
    fontSize: 26,
  },
});
