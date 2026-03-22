import { useEffect, useRef, useState } from "react";
import { Platform } from "react-native";
import {
  Accelerometer,
  Pedometer,
} from "expo-sensors";
import * as Location from "expo-location";
import { useJog } from "@/context/JogContext";

const STEP_LENGTH_M = 0.76;

function haversineDistance(
  lat1: number, lon1: number,
  lat2: number, lon2: number
): number {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function useSensors(active: boolean) {
  const { updateSensorData } = useJog();

  const [permissionStatus, setPermissionStatus] = useState<
    "undetermined" | "granted" | "denied"
  >("undetermined");

  const accelDataRef = useRef({ x: 0, y: 0, z: 0 });
  const stepsRef = useRef(0);
  const speedHistoryRef = useRef<number[]>([]);
  const lastLocationRef = useRef<{ lat: number; lon: number } | null>(null);
  const gpsDistanceRef = useRef(0);
  const usingGpsRef = useRef(false);

  useEffect(() => {
    let pedometerSub: ReturnType<typeof Pedometer.watchStepCount> | null = null;
    let accelSub: ReturnType<typeof Accelerometer.addListener> | null = null;
    let locationSub: Location.LocationSubscription | null = null;

    async function setup() {
      if (Platform.OS === "web") {
        setPermissionStatus("denied");
        return;
      }

      // Request location permission for accurate GPS distance
      const locationPerm = await Location.requestForegroundPermissionsAsync().catch(() => null);
      const locationGranted = locationPerm?.status === "granted";

      // Check sensor availability
      const [pedometerAvailable, accelAvailable] = await Promise.all([
        Pedometer.isAvailableAsync().catch(() => false),
        Accelerometer.isAvailableAsync().catch(() => false),
      ]);

      if (pedometerAvailable) {
        try {
          const permPromise = Pedometer.requestPermissionsAsync();
          const timeout = new Promise<{ status: string }>((_, reject) =>
            setTimeout(() => reject(new Error("timeout")), 3000)
          );
          const { status } = await Promise.race([permPromise, timeout]);
          setPermissionStatus(status === "granted" ? "granted" : "denied");
        } catch {
          setPermissionStatus("denied");
        }
      } else {
        setPermissionStatus(locationGranted ? "granted" : "denied");
      }

      if (!active) return;

      stepsRef.current = 0;
      gpsDistanceRef.current = 0;
      lastLocationRef.current = null;
      usingGpsRef.current = false;

      // GPS tracking for accurate distance
      if (locationGranted) {
        usingGpsRef.current = true;
        locationSub = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.BestForNavigation,
            distanceInterval: 5,
            timeInterval: 1000,
          },
          (loc) => {
            const { latitude, longitude, speed } = loc.coords;
            if (lastLocationRef.current) {
              const delta = haversineDistance(
                lastLocationRef.current.lat,
                lastLocationRef.current.lon,
                latitude,
                longitude
              );
              if (delta < 200) {
                gpsDistanceRef.current += delta;
                updateSensorData({ distanceMeters: gpsDistanceRef.current });
              }
            }
            lastLocationRef.current = { lat: latitude, lon: longitude };

            if (speed !== null && speed >= 0) {
              const speedKmh = Math.min(speed * 3.6, 40);
              speedHistoryRef.current.push(speedKmh);
              if (speedHistoryRef.current.length > 5) speedHistoryRef.current.shift();
              const smoothed =
                speedHistoryRef.current.reduce((a, b) => a + b, 0) /
                speedHistoryRef.current.length;
              updateSensorData({ speedKmh: parseFloat(smoothed.toFixed(1)) });
            }
          }
        ).catch(() => {
          usingGpsRef.current = false;
          return null;
        });
      }

      // Pedometer as step counter (and fallback distance if no GPS)
      if (pedometerAvailable) {
        try {
          pedometerSub = Pedometer.watchStepCount((result) => {
            stepsRef.current = result.steps;
            updateSensorData({ steps: result.steps });
            if (!usingGpsRef.current) {
              const dist = result.steps * STEP_LENGTH_M;
              updateSensorData({ distanceMeters: dist });
            }
          });
        } catch {}
      }

      // Accelerometer for speed when no GPS speed available
      if (accelAvailable && !locationGranted) {
        Accelerometer.setUpdateInterval(500);
        accelSub = Accelerometer.addListener((data) => {
          accelDataRef.current = data;
          const mag = Math.sqrt(data.x ** 2 + data.y ** 2 + data.z ** 2);
          const netAccel = Math.max(0, mag - 1);
          const speedMs = netAccel * 2.2;
          const speedKmh = Math.min(speedMs * 3.6, 25);

          speedHistoryRef.current.push(speedKmh);
          if (speedHistoryRef.current.length > 5) speedHistoryRef.current.shift();

          const smoothed =
            speedHistoryRef.current.reduce((a, b) => a + b, 0) /
            speedHistoryRef.current.length;

          updateSensorData({ speedKmh: parseFloat(smoothed.toFixed(1)) });
        });
      }
    }

    setup();

    return () => {
      pedometerSub?.remove();
      accelSub?.remove();
      locationSub?.remove();
    };
  }, [active]);

  return { permissionStatus };
}
