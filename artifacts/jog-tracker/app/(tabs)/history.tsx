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
import { GlassCard } from "@/components/GlassCard";
import { JogSession, useJog } from "@/context/JogContext";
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

  const gradientColors = isDark
    ? (["#0D1117", "#0F172A", "#1A0A2E"] as const)
    : (["#BCCDE0", "#C8D6E8", "#D6DFF0"] as const);

  const webTopPad = isWeb ? 67 : 0;
  const webBottomPad = isWeb ? 34 : 0;

  if (sessions.length === 0) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0.2, y: 0 }}
          end={{ x: 0.8, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <View
          style={[
            styles.emptyContainer,
            {
              paddingTop: isWeb ? webTopPad + 20 : insets.top + 20,
              paddingBottom: isWeb ? webBottomPad + 120 : insets.bottom + 120,
            },
          ]}
        >
          <Text style={[styles.header, { fontFamily: "Inter_700Bold", color: colors.text }]}>
            History
          </Text>
          <View style={styles.emptyCenter}>
            <GlassCard intensity={50} borderRadius={999} style={styles.emptyIconContainer}>
              <Ionicons name="trail-sign-outline" size={36} color={colors.textSecondary} />
            </GlassCard>
            <Text
              style={[
                styles.emptyTitle,
                { color: colors.text, fontFamily: "Inter_600SemiBold" },
              ]}
            >
              No runs yet
            </Text>
            <Text
              style={[
                styles.emptyText,
                { color: colors.textSecondary, fontFamily: "Inter_400Regular" },
              ]}
            >
              Your completed sessions will appear here
            </Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 0.8, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {/* Orb */}
      <View
        pointerEvents="none"
        style={[
          styles.orb,
          {
            top: isWeb ? webTopPad + 80 : insets.top + 80,
            left: -70,
            backgroundColor: isDark
              ? "rgba(96,165,250,0.1)"
              : "rgba(160,190,240,0.3)",
            width: 220,
            height: 220,
          },
        ]}
      />

      <FlatList
        data={flatList}
        keyExtractor={(item) =>
          item.type === "header"
            ? `header-${item.title}`
            : `session-${item.session.id}`
        }
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{
          paddingTop: isWeb ? webTopPad : insets.top + 16,
          paddingBottom: isWeb ? webBottomPad + 120 : insets.bottom + 120,
          paddingHorizontal: 20,
        }}
        ListHeaderComponent={
          <Text style={[styles.header, { fontFamily: "Inter_700Bold", color: colors.text }]}>
            History
          </Text>
        }
        renderItem={({ item }) => {
          if (item.type === "header") {
            return (
              <Text
                style={[
                  styles.sectionHeader,
                  {
                    color: colors.textSecondary,
                    fontFamily: "Inter_500Medium",
                  },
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
              style={({ pressed }) => [{ opacity: pressed ? 0.9 : 1, marginBottom: 12 }]}
            >
              <GlassCard
                intensity={isExpanded ? 65 : 48}
                borderRadius={20}
                style={[
                  styles.sessionCard,
                  isExpanded && { borderColor: "rgba(255,94,31,0.45)" },
                ]}
              >
                {isExpanded && (
                  <LinearGradient
                    colors={["rgba(255,94,31,0.1)", "transparent"]}
                    style={StyleSheet.absoluteFill}
                  />
                )}
                {/* Card Header */}
                <View style={styles.cardHeader}>
                  <LinearGradient
                    colors={["#FF7A45", "#FF5E1F"]}
                    style={styles.sessionIcon}
                  >
                    <Ionicons name="fitness" size={17} color="#fff" />
                  </LinearGradient>
                  <View style={styles.cardHeaderText}>
                    <Text
                      style={[
                        styles.sessionTime,
                        { color: colors.text, fontFamily: "Inter_600SemiBold" },
                      ]}
                    >
                      {formatTime(s.startedAt)}
                    </Text>
                    <Text
                      style={[
                        styles.sessionDate,
                        { color: colors.textSecondary, fontFamily: "Inter_400Regular" },
                      ]}
                    >
                      {formatShortDate(s.startedAt)}
                    </Text>
                  </View>
                  <View style={styles.cardHeaderRight}>
                    <Text
                      style={[
                        styles.duration,
                        { color: colors.text, fontFamily: "Inter_700Bold" },
                      ]}
                    >
                      {formatDuration(s.durationSeconds)}
                    </Text>
                    <Ionicons
                      name={isExpanded ? "chevron-up" : "chevron-down"}
                      size={14}
                      color={colors.textTertiary}
                    />
                  </View>
                </View>

                {/* Divider */}
                <View style={[styles.divider, { backgroundColor: "rgba(255,255,255,0.15)" }]} />

                {/* Quick Stats */}
                <View style={styles.quickStats}>
                  <QuickStat
                    label="Distance"
                    value={formatDistance(s.distanceMeters)}
                    colors={colors}
                  />
                  <View style={[styles.statDivider, { backgroundColor: "rgba(255,255,255,0.15)" }]} />
                  <QuickStat
                    label="Steps"
                    value={s.steps.toLocaleString()}
                    colors={colors}
                  />
                  <View style={[styles.statDivider, { backgroundColor: "rgba(255,255,255,0.15)" }]} />
                  <QuickStat
                    label="Calories"
                    value={`${s.calories}`}
                    suffix="kcal"
                    colors={colors}
                    highlight
                  />
                </View>

                {/* Expanded Detail */}
                {isExpanded && (
                  <View style={styles.expandedSection}>
                    <View style={[styles.divider, { backgroundColor: "rgba(255,255,255,0.15)", marginBottom: 12 }]} />
                    <View style={styles.detailGrid}>
                      <DetailRow
                        icon="speedometer-outline"
                        label="Avg Speed"
                        value={`${s.avgSpeedKmh} km/h`}
                        colors={colors}
                      />
                      <DetailRow
                        icon="flash-outline"
                        label="Max Speed"
                        value={`${s.maxSpeedKmh} km/h`}
                        colors={colors}
                      />
                    </View>
                    <Pressable
                      onPress={() => handleDelete(s)}
                      style={({ pressed }) => [
                        styles.deleteBtn,
                        { opacity: pressed ? 0.65 : 1 },
                      ]}
                    >
                      <Ionicons name="trash-outline" size={14} color="#F87171" />
                      <Text
                        style={[
                          styles.deleteBtnText,
                          { fontFamily: "Inter_500Medium" },
                        ]}
                      >
                        Delete
                      </Text>
                    </Pressable>
                  </View>
                )}
              </GlassCard>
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
      <Text
        style={[
          styles.quickStatValue,
          {
            color: highlight ? "#FF5E1F" : colors.text,
            fontFamily: "Inter_700Bold",
          },
        ]}
      >
        {value}
        {suffix ? (
          <Text style={[styles.quickStatSuffix, { color: colors.textTertiary }]}>
            {" "}{suffix}
          </Text>
        ) : null}
      </Text>
      <Text
        style={[
          styles.quickStatLabel,
          { color: colors.textTertiary, fontFamily: "Inter_400Regular" },
        ]}
      >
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
      <Text
        style={[
          styles.detailLabel,
          { color: colors.textSecondary, fontFamily: "Inter_500Medium" },
        ]}
      >
        {label}
      </Text>
      <Text
        style={[
          styles.detailValue,
          { color: colors.text, fontFamily: "Inter_600SemiBold" },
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
  emptyContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  emptyCenter: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
  },
  emptyIconContainer: {
    width: 80,
    height: 80,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: {
    fontSize: 20,
  },
  emptyText: {
    fontSize: 15,
    textAlign: "center",
  },
  header: {
    fontSize: 28,
    marginBottom: 20,
    letterSpacing: -0.5,
  },
  sectionHeader: {
    fontSize: 12,
    letterSpacing: 1,
    marginTop: 16,
    marginBottom: 8,
    textTransform: "uppercase",
  },
  sessionCard: {
    overflow: "hidden",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    paddingBottom: 12,
  },
  sessionIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  cardHeaderText: { flex: 1 },
  sessionTime: {
    fontSize: 15,
  },
  sessionDate: {
    fontSize: 12,
    marginTop: 2,
  },
  cardHeaderRight: {
    alignItems: "flex-end",
    gap: 4,
  },
  duration: {
    fontSize: 17,
  },
  divider: {
    height: 1,
    marginHorizontal: 16,
  },
  quickStats: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  quickStat: {
    flex: 1,
    alignItems: "center",
    gap: 3,
  },
  statDivider: {
    width: 1,
    height: 30,
    alignSelf: "center",
  },
  quickStatValue: {
    fontSize: 14,
  },
  quickStatSuffix: {
    fontSize: 11,
  },
  quickStatLabel: {
    fontSize: 11,
  },
  expandedSection: {
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  detailGrid: {
    gap: 10,
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  detailLabel: {
    flex: 1,
    fontSize: 13,
  },
  detailValue: {
    fontSize: 13,
  },
  deleteBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    alignSelf: "flex-end",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "rgba(248,113,113,0.4)",
  },
  deleteBtnText: {
    fontSize: 12,
    color: "#F87171",
  },
});
