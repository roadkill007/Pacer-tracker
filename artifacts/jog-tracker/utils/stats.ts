import { JogSession } from "@/context/JogContext";

export function calcLbsLost(distanceMeters: number): number {
  const km = distanceMeters / 1000;
  return parseFloat(((km * 62.1) / 3500).toFixed(2));
}

function startOfDay(date: Date): number {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function startOfWeek(date: Date): number {
  const d = new Date(date);
  const day = d.getDay();
  d.setDate(d.getDate() - day);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export type PeriodStats = {
  totalSessions: number;
  totalDurationSeconds: number;
  totalDistanceMeters: number;
  totalCalories: number;
  totalSteps: number;
  totalLbsLost: number;
  avgSpeedKmh: number;
  avgPaceMinKm: number;
};

function emptyStats(): PeriodStats {
  return {
    totalSessions: 0,
    totalDurationSeconds: 0,
    totalDistanceMeters: 0,
    totalCalories: 0,
    totalSteps: 0,
    totalLbsLost: 0,
    avgSpeedKmh: 0,
    avgPaceMinKm: 0,
  };
}

function computeStats(sessions: JogSession[]): PeriodStats {
  if (sessions.length === 0) return emptyStats();

  const totals = sessions.reduce(
    (acc, s) => {
      acc.totalDurationSeconds += s.durationSeconds;
      acc.totalDistanceMeters += s.distanceMeters;
      acc.totalCalories += s.calories;
      acc.totalSteps += s.steps;
      acc.totalSpeedSum += s.avgSpeedKmh;
      return acc;
    },
    {
      totalDurationSeconds: 0,
      totalDistanceMeters: 0,
      totalCalories: 0,
      totalSteps: 0,
      totalSpeedSum: 0,
    }
  );

  const avgSpeedKmh = totals.totalSpeedSum / sessions.length;
  const avgPaceMinKm =
    avgSpeedKmh > 0 ? 60 / avgSpeedKmh : 0;

  return {
    totalSessions: sessions.length,
    totalDurationSeconds: totals.totalDurationSeconds,
    totalDistanceMeters: totals.totalDistanceMeters,
    totalCalories: totals.totalCalories,
    totalSteps: totals.totalSteps,
    totalLbsLost: calcLbsLost(totals.totalDistanceMeters),
    avgSpeedKmh: parseFloat(avgSpeedKmh.toFixed(1)),
    avgPaceMinKm: parseFloat(avgPaceMinKm.toFixed(1)),
  };
}

export function getDayStats(sessions: JogSession[], date: Date): PeriodStats {
  const dayStart = startOfDay(date);
  const dayEnd = dayStart + 86400000;
  return computeStats(
    sessions.filter((s) => s.startedAt >= dayStart && s.startedAt < dayEnd)
  );
}

export function getWeekStats(sessions: JogSession[], date: Date): PeriodStats {
  const weekStart = startOfWeek(date);
  const weekEnd = weekStart + 7 * 86400000;
  return computeStats(
    sessions.filter((s) => s.startedAt >= weekStart && s.startedAt < weekEnd)
  );
}

export function getAllTimeStats(sessions: JogSession[]): PeriodStats {
  return computeStats(sessions);
}

export function getWeeklyBarData(
  sessions: JogSession[],
  date: Date
): { day: string; distanceKm: number; calories: number }[] {
  const weekStart = startOfWeek(date);
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return days.map((day, i) => {
    const dayStart = weekStart + i * 86400000;
    const dayEnd = dayStart + 86400000;
    const daySessions = sessions.filter(
      (s) => s.startedAt >= dayStart && s.startedAt < dayEnd
    );
    const dist = daySessions.reduce((a, s) => a + s.distanceMeters, 0) / 1000;
    const cal = daySessions.reduce((a, s) => a + s.calories, 0);
    return { day, distanceKm: parseFloat(dist.toFixed(2)), calories: cal };
  });
}
