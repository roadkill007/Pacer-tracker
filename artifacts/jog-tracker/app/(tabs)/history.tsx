import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import React, { useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useColorScheme,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Colors from "@/constants/colors";
import { JogSession, useJog } from "@/context/JogContext";
import { calcLbsLost } from "@/utils/stats";
import {
  formatDate,
  formatDistance,
  formatDuration,
  formatShortDate,
  formatTime,
} from "@/utils/format";

type GroupedSessions = { title: string; data: JogSession[] }[];

export default function HistoryScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const colors = isDark ? Colors.dark : Colors.light;
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const { sessions, deleteSession } = useJog();

  const grouped = useMemo<GroupedSessions>(() => {
    const map = new Map<string, JogSession[]>();
    sessions.forEach((s) => {
      const key = formatDate(s.startedAt);
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(s);
    });
    return Array.from(map.entries()).map(([title, data]) => ({ title, data }));
  }, [sessions]);

  const flatList = useMemo(() => {
    type Item =
      | { type: "header"; title: string }
      | { type: "session"; session: JogSession };
    const items: Item[] = [];
    grouped.forEach((group) => {
      items.push({ type: "header", title: group.title });
      group.data.forEach((s) => items.push({ type: "session", session: s }));
    });
    return items;
  }, [grouped]);

  const handleDelete = (session: JogSession) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert("Delete Session", "Remove this session from history?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          deleteSession(session.id);
          if (expandedId === session.id) setExpandedId(null);
        },
      },
    ]);
  };

  if (sessions.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View
          style={[
            styles.emptyContainer,
            {
              paddingTop: isWeb ? 87 : insets.top + 20,
              paddingBottom: isWeb ? 154 : insets.bottom + 120,
            },
          ]}
        >
          <Text style={[styles.header, { color: colors.text, fontFamily: "Inter_700Bold" }]}>
            History
          </Text>
          <View style={styles.emptyCenter}>
            <View style={[styles.emptyIconContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Ionicons name="trail-sign-outline" size={36} color={colors.textSecondary} />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.text, fontFamily: "Inter_600SemiBold" }]}>
              No runs yet
            </Text>
            <Text style={[styles.emptyText, { color: colors.textSecondary, fontFamily: "Inter_400Regular" }]}>
              Your completed sessions will appear here
            </Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={flatList}
        keyExtractor={(item) =>
          item.type === "header" ? `header-${item.title}` : `session-${item.session.id}`
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: isWeb ? 67 : insets.top + 16,
          paddingBottom: isWeb ? 154 : insets.bottom + 120,
          paddingHorizontal: 20,
        }}
        ListHeaderComponent={
          <Text style={[styles.header, { color: colors.text, fontFamily: "Inter_700Bold" }]}>
            History
          </Text>
        }
        renderItem={({ item }) => {
          if (item.type === "header") {
            return (
              <Text
                style={[
                  styles.sectionHeader,
                  { color: colors.textTertiary, fontFamily: "Inter_500Medium" },
                ]}
              >
                {item.title}
              </Text>
            );
          }

          const s = item.session;
          const isExpanded = expandedId === s.id;

          return (
            <Pressable
              onPress={() => {
                Haptics.selectionAsync();
                setExpandedId(isExpanded ? null : s.id);
              }}
              style={({ pressed }) => [{ opacity: pressed ? 0.92 : 1, marginBottom: 12 }]}
            >
              {/* Outer shadow wrapper — no overflow:hidden so elevation works on Android */}
              <View
                style={[
                  styles.sessionCardShadow,
                  { shadowColor: colors.cardShadow },
                ]}
              >
                {/* Inner card — overflow:hidden for border-radius clipping */}
                <View
                  style={[
                    styles.sessionCard,
                    {
                      backgroundColor: colors.surface,
                      borderColor: isExpanded ? colors.accent + "50" : colors.border,
                    },
                  ]}
                >
                  {/* Card Header */}
                  <View style={styles.cardHeader}>
                    <LinearGradient
                      colors={["#3B82F6", "#2563EB"]}
                      style={styles.sessionIcon}
                    >
                      <Ionicons name="fitness" size={17} color="#fff" />
                    </LinearGradient>
                    <View style={styles.cardHeaderText}>
                      <Text style={[styles.sessionTime, { color: colors.text, fontFamily: "Inter_600SemiBold" }]}>
                        {formatTime(s.startedAt)}
                      </Text>
                      <Text style={[styles.sessionDate, { color: colors.textSecondary, fontFamily: "Inter_400Regular" }]}>
                        {formatShortDate(s.startedAt)}
                      </Text>
                    </View>
                    <View style={styles.cardHeaderRight}>
                      <Text style={[styles.duration, { color: colors.text, fontFamily: "Inter_700Bold" }]}>
                        {formatDuration(s.durationSeconds)}
                      </Text>
                      <Ionicons name={isExpanded ? "chevron-up" : "chevron-down"} size={16} color={colors.textTertiary} />
                    </View>
                  </View>

                  {/* Divider */}
                  <View style={[styles.divider, { backgroundColor: colors.border }]} />

                  {/* Quick Stats */}
                  <View style={styles.quickStats}>
                    <QuickStat label="Distance" value={formatDistance(s.distanceMeters)} colors={colors} />
                    <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
                    <QuickStat label="Steps" value={s.steps.toLocaleString()} colors={colors} />
                    <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
                    <QuickStat label="Calories" value={`${s.calories}`} suffix="kcal" colors={colors} />
                    <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
                    <QuickStat label="Lbs Lost" value={`${calcLbsLost(s.distanceMeters)}`} suffix="lbs" colors={colors} highlight />
                  </View>

                  {/* Expanded Detail */}
                  {isExpanded && (
                    <View style={[styles.expandedSection, { borderTopColor: colors.border }]}>
                      <View style={styles.detailGrid}>
                        <DetailRow icon="speedometer-outline" label="Avg Speed" value={`${s.avgSpeedKmh} km/h`} colors={colors} />
                        <DetailRow icon="flash-outline" label="Max Speed" value={`${s.maxSpeedKmh} km/h`} colors={colors} />
                      </View>
                      <Pressable
                        onPress={() => handleDelete(s)}
                        style={({ pressed }) => [styles.deleteBtn, { opacity: pressed ? 0.65 : 1 }]}
                      >
                        <Ionicons name="trash-outline" size={14} color="#EF4444" />
                        <Text style={[styles.deleteBtnText, { fontFamily: "Inter_500Medium" }]}>
                          Delete
                        </Text>
                      </Pressable>
                    </View>
                  )}
                </View>
              </View>
            </Pressable>
          );
        }}
      />
    </View>
  );
}

function QuickStat({
  label,
  value,
  suffix,
  colors,
  highlight,
}: {
  label: string;
  value: string;
  suffix?: string;
  colors: typeof Colors.light;
  highlight?: boolean;
}) {
  return (
    <View style={styles.quickStat}>
      <Text style={[styles.quickStatValue, { color: highlight ? colors.accent : colors.text, fontFamily: "Inter_700Bold" }]}>
        {value}
        {suffix ? (
          <Text style={[styles.quickStatSuffix, { color: colors.textTertiary }]}>{" "}{suffix}</Text>
        ) : null}
      </Text>
      <Text style={[styles.quickStatLabel, { color: colors.textTertiary, fontFamily: "Inter_400Regular" }]}>
        {label}
      </Text>
    </View>
  );
}

function DetailRow({
  icon,
  label,
  value,
  colors,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  colors: typeof Colors.light;
}) {
  return (
    <View style={styles.detailRow}>
      <Ionicons name={icon} size={15} color={colors.textSecondary} />
      <Text style={[styles.detailLabel, { color: colors.textSecondary, fontFamily: "Inter_500Medium" }]}>
        {label}
      </Text>
      <Text style={[styles.detailValue, { color: colors.text, fontFamily: "Inter_600SemiBold" }]}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  emptyContainer: { flex: 1, paddingHorizontal: 20 },
  emptyCenter: { flex: 1, alignItems: "center", justifyContent: "center" },
  emptyIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  emptyTitle: { fontSize: 20, marginBottom: 8 },
  emptyText: { fontSize: 15, textAlign: "center" },
  header: { fontSize: 28, marginBottom: 20, letterSpacing: -0.5 },
  sectionHeader: {
    fontSize: 12,
    letterSpacing: 0.8,
    marginTop: 16,
    marginBottom: 8,
    textTransform: "uppercase",
  },
  sessionCardShadow: {
    borderRadius: 18,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  sessionCard: {
    borderRadius: 18,
    borderWidth: 1,
    overflow: "hidden",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    paddingBottom: 12,
  },
  sessionIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  cardHeaderText: { flex: 1 },
  sessionTime: { fontSize: 15 },
  sessionDate: { fontSize: 12, marginTop: 2 },
  cardHeaderRight: { alignItems: "flex-end" },
  duration: { fontSize: 17, marginBottom: 4 },
  divider: { height: 1, marginHorizontal: 16 },
  quickStats: { flexDirection: "row", paddingHorizontal: 16, paddingVertical: 14 },
  quickStat: { flex: 1, alignItems: "center" },
  statDivider: { width: 1, height: 30, alignSelf: "center" },
  quickStatValue: { fontSize: 14, lineHeight: 18 },
  quickStatSuffix: { fontSize: 11 },
  quickStatLabel: { fontSize: 11, marginTop: 3 },
  expandedSection: {
    borderTopWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  detailGrid: { marginBottom: 12 },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  detailLabel: { flex: 1, fontSize: 13, marginLeft: 10 },
  detailValue: { fontSize: 13 },
  deleteBtn: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-end",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#FECACA",
  },
  deleteBtnText: { fontSize: 12, color: "#EF4444", marginLeft: 5 },
});
