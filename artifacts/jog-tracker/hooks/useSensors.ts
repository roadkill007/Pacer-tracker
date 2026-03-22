import { useEffect, useRef, useState } from "react";
import { Platform } from "react-native";
import { Pedometer } from "expo-sensors";
import * as Location from "expo-location";
import { useJog } from "@/context/JogContext";

const STEP_LENGTH_M = 0.762;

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

/**
 * sessionActive — true while a session exists (running OR paused).
 *                 GPS (CLLocationManager) and CMPedometer subscriptions are
 *                 created once here and kept alive until the session ends,
 *                 so accumulated data is never lost across pause/resume.
 *
 * collecting    — true only while actively running (not paused).
 *                 Sensor readings are accumulated only while this is true.
 */
export function useSensors(sessionActive: boolean, collecting: boolean) {
  const { updateSensorData } = useJog();

  const [permissionStatus, setPermissionStatus] = useState<
    "undetermined" | "granted" | "denied"
  >("undetermined");

  // Ref mirrors — updated outside effect so callbacks always read current value.
  const collectingRef = useRef(collecting);

  // GPS / CLLocationManager accumulators
  const gpsDistanceRef = useRef(0);
  const lastLocationRef = useRef<{ lat: number; lon: number } | null>(null);
  const usingGpsRef = useRef(false);
  const speedWindowRef = useRef<number[]>([]);

  // CMPedometer step tracking across pause/resume:
  //   pedometerBaseRef  — pedometer reading at the start of the current run segment
  //   stepAccumRef      — total confirmed steps accumulated before the current segment
  //   lastTotalStepsRef — most recent computed total (used to snapshot at pause)
  const pedometerBaseRef = useRef(0);
  const stepAccumRef = useRef(0);
  const lastTotalStepsRef = useRef(0);

  // Sync collectingRef and handle the pause/resume transition.
  useEffect(() => {
    const wasCollecting = collectingRef.current;
    collectingRef.current = collecting;

    if (wasCollecting && !collecting) {
      // Transitioning to PAUSE:
      // Lock in the total steps accumulated up to this moment so that steps
      // taken while paused are excluded from the next run segment.
      stepAccumRef.current = lastTotalStepsRef.current;
      // Clear speed display immediately.
      updateSensorData({ speedKmh: 0 });
      // Drop GPS anchor so there is no spurious distance jump on resume.
      lastLocationRef.current = null;
    }
    // pedometerBaseRef is kept current by the watchStepCount callback while
    // paused, so the next run segment starts from the right baseline.
  }, [collecting]);

  // Main subscription — tied to sessionActive only.
  // Keeps CLLocationManager + CMPedometer alive across pause/resume.
  useEffect(() => {
    if (!sessionActive) {
      // Session ended — reset everything for the next session.
      gpsDistanceRef.current = 0;
      lastLocationRef.current = null;
      usingGpsRef.current = false;
      speedWindowRef.current = [];
      pedometerBaseRef.current = 0;
      stepAccumRef.current = 0;
      lastTotalStepsRef.current = 0;
      return;
    }

    let pedometerSub: ReturnType<typeof Pedometer.watchStepCount> | null = null;
    let locationSub: Location.LocationSubscription | null = null;

    async function setup() {
      if (Platform.OS === "web") {
        setPermissionStatus("denied");
        return;
      }

      // ── CLLocationManager (expo-location) ─────────────────────────────────
      const locationPerm = await Location.requestForegroundPermissionsAsync().catch(() => null);
      const locationGranted = locationPerm?.status === "granted";

      // ── CMPedometer (expo-sensors Pedometer) ──────────────────────────────
      const pedometerAvailable = await Pedometer.isAvailableAsync().catch(() => false);

      if (pedometerAvailable) {
        try {
          const { status } = await Promise.race<{ status: string }>([
            Pedometer.requestPermissionsAsync(),
            new Promise<{ status: string }>((_, reject) =>
              setTimeout(() => reject(new Error("timeout")), 3000)
            ),
          ]);
          setPermissionStatus(status === "granted" ? "granted" : "denied");
        } catch {
          setPermissionStatus("denied");
        }
      } else {
        setPermissionStatus(locationGranted ? "granted" : "denied");
      }

      // ── GPS distance + speed (CLLocationManager / kCLLocationAccuracyBestForNavigation)
      if (locationGranted) {
        usingGpsRef.current = true;
        locationSub = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.BestForNavigation,
            distanceInterval: 2,  // metres
            timeInterval: 1000,   // ms
          },
          (loc) => {
            if (!collectingRef.current) return; // paused — discard update

            const { latitude, longitude, speed } = loc.coords;

            // Accumulate distance from consecutive GPS fixes (haversine on CLLocationManager coords)
            if (lastLocationRef.current) {
              const delta = haversineDistance(
                lastLocationRef.current.lat,
                lastLocationRef.current.lon,
                latitude,
                longitude
              );
              // Discard noise jumps > 80 m between ticks
              if (delta >= 0 && delta < 80) {
                gpsDistanceRef.current += delta;
                updateSensorData({ distanceMeters: gpsDistanceRef.current });
              }
            }
            lastLocationRef.current = { lat: latitude, lon: longitude };

            // Instantaneous speed from CLLocationManager (Kalman-filtered on iOS)
            if (speed !== null && speed >= 0) {
              const kmh = Math.min(speed * 3.6, 45);
              speedWindowRef.current.push(kmh);
              if (speedWindowRef.current.length > 5) speedWindowRef.current.shift();
              const smoothed =
                speedWindowRef.current.reduce((a, b) => a + b, 0) /
                speedWindowRef.current.length;
              updateSensorData({ speedKmh: parseFloat(smoothed.toFixed(1)) });
            }
          }
        ).catch(() => {
          usingGpsRef.current = false;
          return null;
        });
      }

      // ── CMPedometer (watchStepCount) ──────────────────────────────────────
      // The subscription counts from 0 at creation time and keeps running
      // across pause/resume. We track a per-segment baseline so that steps
      // taken while paused are excluded:
      //
      //   total = stepAccumRef (locked at pause) + (result.steps - pedometerBaseRef)
      //
      // During pause: we keep pedometerBaseRef current so the next segment's
      //               delta starts from the right value.
      if (pedometerAvailable) {
        try {
          pedometerBaseRef.current = 0; // pedometer starts at 0 on new subscription
          pedometerSub = Pedometer.watchStepCount((result) => {
            if (!collectingRef.current) {
              // Paused — advance base so paused steps are excluded on resume.
              pedometerBaseRef.current = result.steps;
              return;
            }

            const segmentSteps = Math.max(0, result.steps - pedometerBaseRef.current);
            const totalSteps = stepAccumRef.current + segmentSteps;
            lastTotalStepsRef.current = totalSteps;

            updateSensorData({ steps: totalSteps });

            // Fallback distance when GPS is unavailable (uses CMPedometer stride estimate)
            if (!usingGpsRef.current) {
              updateSensorData({ distanceMeters: totalSteps * STEP_LENGTH_M });
            }
          });
        } catch {}
      }
    }

    setup();

    return () => {
      pedometerSub?.remove();
      locationSub?.remove();
    };
  }, [sessionActive]);

  return { permissionStatus };
}
