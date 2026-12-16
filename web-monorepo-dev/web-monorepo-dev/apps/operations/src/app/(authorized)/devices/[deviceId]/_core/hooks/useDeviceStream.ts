"use client";

import { useEffect, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";

import { HttpClient } from "@/core/services/client";
import { env } from "@/env/client";
import type {
  LiveStreamStatus,
  SocketStatus,
  TerminalEntry,
} from "../types/terminal";

const MAX_ENTRIES = 500;
const FLUSH_INTERVAL_MS = 100;
const MAX_FLUSH_PER_TICK = 10;
const INACTIVITY_TIMEOUT_MS = 60_000;

type DeviceDataPayload = {
  deviceId: string;
  timestamp: string;
  telemetry: Record<string, unknown>;
};

type UseDeviceStreamReturn = {
  entries: TerminalEntry[];
  connectionStatus: SocketStatus;
  streamStatus: LiveStreamStatus;
  isPaused: boolean;
  setIsPaused: (paused: boolean) => void;
  clearEntries: () => void;
  resetInactivityTimer: () => void;
};

export function useDeviceStream(deviceId: string): UseDeviceStreamReturn {
  const [entries, setEntries] = useState<TerminalEntry[]>([]);
  const [connectionStatus, setConnectionStatus] =
    useState<SocketStatus>("connecting");
  const [streamStatus, setStreamStatus] =
    useState<LiveStreamStatus>("starting");
  const [isPaused, setIsPaused] = useState(false);

  const pendingBuffer = useRef<TerminalEntry[]>([]);
  const isPausedRef = useRef(false);
  const inactivityTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  isPausedRef.current = isPaused;

  function resetInactivityTimer() {
    if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
    inactivityTimer.current = setTimeout(() => {
      setStreamStatus("expired");
    }, INACTIVITY_TIMEOUT_MS);
  }

  useEffect(() => {
    const token = HttpClient.getToken();

    const socket: Socket = io(env.NEXT_PUBLIC_API_URL, {
      transports: ["websocket"],
      auth: { token },
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 30000,
    });

    socket.on("connect", () => {
      setConnectionStatus("connected");
      socket.emit(
        "subscribe",
        { deviceId },
        (ack: { success: boolean; deviceId?: string; error?: string }) => {
          if (!ack.success) {
            setConnectionStatus("failed");
          }
        },
      );
    });

    socket.on("disconnect", () => {
      setConnectionStatus("disconnected");
    });

    socket.on("connect_error", () => {
      setConnectionStatus("failed");
    });

    socket.on("device:data", (data: DeviceDataPayload) => {
      const parsed = new Date(data.timestamp);
      const entry: TerminalEntry = {
        id: crypto.randomUUID(),
        timestamp: Number.isNaN(parsed.getTime()) ? new Date() : parsed,
        payload: JSON.stringify(data.telemetry),
        type: "stream",
      };

      setStreamStatus("connected");
      resetInactivityTimer();

      if (!isPausedRef.current) {
        pendingBuffer.current.push(entry);
      }
    });

    const flushInterval = setInterval(() => {
      if (pendingBuffer.current.length === 0) return;

      const batch = pendingBuffer.current.splice(0, MAX_FLUSH_PER_TICK);

      setEntries((prev) => {
        const next = [...prev, ...batch];

        return next.length > MAX_ENTRIES
          ? next.slice(next.length - MAX_ENTRIES)
          : next;
      });
    }, FLUSH_INTERVAL_MS);

    resetInactivityTimer();

    return () => {
      clearInterval(flushInterval);
      if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
      socket.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deviceId]);

  return {
    entries,
    connectionStatus,
    streamStatus,
    isPaused,
    setIsPaused,
    clearEntries: () => setEntries([]),
    resetInactivityTimer,
  };
}
