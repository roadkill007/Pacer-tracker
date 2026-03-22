import AsyncStorage from "@react-native-async-storage/async-storage";
import createContextHook from "@nkzw/create-context-hook";
import React, { useCallback, useEffect, useRef, useState } from "react";

export type JogSession = {
  id: string;
  startedAt: number;
  endedAt: number;
  durationSeconds: number;
  steps: number;
  distanceMeters: number;
  avgSpeedKmh: number;
  maxSpeedKmh: number;
  calories: number;
};

export type SessionState = "idle" | "running" | "paused";

const STORAGE_KEY = "@jog_tracker_sessions";

function generateId(): string {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

function estimateCalories(
  durationSeconds: number,
  steps: number,
  avgSpeedKmh: number
): number {
  const durationMin = durationSeconds / 60;
  const MET = avgSpeedKmh < 6 ? 6 : avgSpeedKmh < 9 ? 8.3 : 11.5;
  const weightKg = 70;
  return Math.round(MET * weightKg * (durationMin / 60));
}

function useJogContextValue() {
  const [sessions, setSessions] = useState<JogSession[]>([]);
  const [sessionState, setSessionState] = useState<SessionState>("idle");
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [steps, setSteps] = useState(0);
  const [distanceMeters, setDistanceMeters] = useState(0);
  const [currentSpeedKmh, setCurrentSpeedKmh] = useState(0);
  const [maxSpeedKmh, setMaxSpeedKmh] = useState(0);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(0);
  const pausedElapsedRef = useRef<number>(0);

  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) setSessions(JSON.parse(raw));
    } catch {}
  };

  const saveSessions = useCallback(async (list: JogSession[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch {}
  }, []);

  const startTimer = useCallback(() => {
    startTimeRef.current = Date.now();
    timerRef.current = setInterval(() => {
      const elapsed =
        pausedElapsedRef.current +
        Math.floor((Date.now() - startTimeRef.current) / 1000);
      setElapsedSeconds(elapsed);
    }, 1000);
  }, []);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const startSession = useCallback(() => {
    if (sessionState === "idle") {
      pausedElapsedRef.current = 0;
      setElapsedSeconds(0);
      setSteps(0);
      setDistanceMeters(0);
      setCurrentSpeedKmh(0);
      setMaxSpeedKmh(0);
    } else {
      pausedElapsedRef.current = elapsedSeconds;
    }
    startTimer();
    setSessionState("running");
  }, [sessionState, elapsedSeconds, startTimer]);

  const pauseSession = useCallback(() => {
    stopTimer();
    pausedElapsedRef.current = elapsedSeconds;
    setSessionState("paused");
  }, [stopTimer, elapsedSeconds]);

  const stopSession = useCallback(() => {
    stopTimer();
    const duration = elapsedSeconds;
    const avgSpeed =
      duration > 0 ? (distanceMeters / 1000 / (duration / 3600)) : 0;
    const calories = estimateCalories(duration, steps, avgSpeed);

    const session: JogSession = {
      id: generateId(),
      startedAt: Date.now() - duration * 1000,
      endedAt: Date.now(),
      durationSeconds: duration,
      steps,
      distanceMeters,
      avgSpeedKmh: parseFloat(avgSpeed.toFixed(2)),
      maxSpeedKmh,
      calories,
    };

    const updated = [session, ...sessions];
    setSessions(updated);
    saveSessions(updated);

    setSessionState("idle");
    setElapsedSeconds(0);
    setSteps(0);
    setDistanceMeters(0);
    setCurrentSpeedKmh(0);
    setMaxSpeedKmh(0);
    pausedElapsedRef.current = 0;

    return session;
  }, [
    stopTimer,
    elapsedSeconds,
    steps,
    distanceMeters,
    maxSpeedKmh,
    sessions,
    saveSessions,
  ]);

  const updateSensorData = useCallback(
    (data: { steps?: number; distanceMeters?: number; speedKmh?: number }) => {
      if (data.steps !== undefined) setSteps(data.steps);
      if (data.distanceMeters !== undefined) setDistanceMeters(data.distanceMeters);
      if (data.speedKmh !== undefined) {
        setCurrentSpeedKmh(data.speedKmh);
        setMaxSpeedKmh((prev) => Math.max(prev, data.speedKmh!));
      }
    },
    []
  );

  const deleteSession = useCallback(
    async (id: string) => {
      const updated = sessions.filter((s) => s.id !== id);
      setSessions(updated);
      await saveSessions(updated);
    },
    [sessions, saveSessions]
  );

  const avgSpeedKmh =
    elapsedSeconds > 0
      ? (distanceMeters / 1000 / (elapsedSeconds / 3600))
      : 0;

  const liveCalories = estimateCalories(
    elapsedSeconds,
    steps,
    avgSpeedKmh
  );

  return {
    sessions,
    sessionState,
    elapsedSeconds,
    steps,
    distanceMeters,
    currentSpeedKmh,
    maxSpeedKmh,
    avgSpeedKmh,
    liveCalories,
    startSession,
    pauseSession,
    stopSession,
    updateSensorData,
    deleteSession,
  };
}

export const [JogProvider, useJog] = createContextHook(useJogContextValue);
