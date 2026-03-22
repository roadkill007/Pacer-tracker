import { useEffect, useRef, useState } from "react";
import { Platform } from "react-native";
import {
  Accelerometer,
  Gyroscope,
  Pedometer,
} from "expo-sensors";
import { useJog } from "@/context/JogContext";

const STEP_LENGTH_M = 0.76;

export function useSensors(active: boolean) {
  const { updateSensorData } = useJog();

  const [permissionStatus, setPermissionStatus] = useState<
    "undetermined" | "granted" | "denied"
  >("undetermined");

  const accelDataRef = useRef({ x: 0, y: 0, z: 0 });
  const stepsRef = useRef(0);
  const speedHistoryRef = useRef<number[]>([]);

  useEffect(() => {
    let pedometerSub: ReturnType<typeof Pedometer.watchStepCount> | null = null;
    let accelSub: ReturnType<typeof Accelerometer.addListener> | null = null;

    async function setup() {
      if (Platform.OS === "web") {
        setPermissionStatus("denied");
        return;
      }

      // Check availability before requesting permissions to avoid hangs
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
        setPermissionStatus("denied");
      }

      if (!active) return;

      stepsRef.current = 0;

      if (pedometerAvailable) {
        try {
          pedometerSub = Pedometer.watchStepCount((result) => {
            stepsRef.current = result.steps;
            const dist = result.steps * STEP_LENGTH_M;
            updateSensorData({ steps: result.steps, distanceMeters: dist });
          });
        } catch {}
      }

      if (accelAvailable) {
        Accelerometer.setUpdateInterval(500);
        accelSub = Accelerometer.addListener((data) => {
          accelDataRef.current = data;
          const mag = Math.sqrt(data.x ** 2 + data.y ** 2 + data.z ** 2);
          const netAccel = Math.max(0, mag - 1);
          const speedMs = netAccel * 2.2;
          const speedKmh = Math.min(speedMs * 3.6, 25);

          speedHistoryRef.current.push(speedKmh);
          if (speedHistoryRef.current.length > 5) {
            speedHistoryRef.current.shift();
          }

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
    };
  }, [active]);

  return { permissionStatus };
}
