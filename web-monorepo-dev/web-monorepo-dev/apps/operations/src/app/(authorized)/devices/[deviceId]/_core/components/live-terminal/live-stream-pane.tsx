"use client";

import { Button } from "@nclarity/ui";
import { Fragment, useEffect, useRef } from "react";

import { useDeviceStream } from "@/app/(authorized)/devices/[deviceId]/_core/hooks/useDeviceStream";
import { TerminalService } from "@/app/(authorized)/devices/[deviceId]/_core/services/terminal.client";
import type {
  LiveStreamStatus,
  TerminalEntry,
} from "@/app/(authorized)/devices/[deviceId]/_core/types/terminal";

// ─── LiveStreamPane ────────────────────────────────────────────────────────

export function LiveStreamPane({ deviceId }: { deviceId: string }) {
  const {
    entries,
    streamStatus,
    isPaused,
    setIsPaused,
    clearEntries,
    resetInactivityTimer,
  } = useDeviceStream(deviceId);

  const scrollRef = useRef<HTMLDivElement>(null);
  const isAtBottomRef = useRef(true);

  useEffect(() => {
    TerminalService.syncLiveData(deviceId, 1).catch(() => {});

    return () => {
      TerminalService.syncLiveData(deviceId, 0).catch(() => {});
    };
  }, [deviceId]);

  useEffect(() => {
    if (isAtBottomRef.current && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [entries]);

  function handleScroll() {
    if (!scrollRef.current) return;

    const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;

    isAtBottomRef.current = scrollHeight - scrollTop - clientHeight < 50;
  }

  async function handleTogglePause() {
    if (isPaused) {
      await TerminalService.syncLiveData(deviceId, 1).catch(() => {});
      setIsPaused(false);
    } else {
      await TerminalService.syncLiveData(deviceId, 0).catch(() => {});
      setIsPaused(true);
    }
  }

  async function handleRestart() {
    await TerminalService.syncLiveData(deviceId, 0).catch(() => {});
    await TerminalService.syncLiveData(deviceId, 1).catch(() => {});
    resetInactivityTimer();
  }

  return (
    <Fragment>
      <div className="flex h-[37px] shrink-0 items-center justify-between border-b border-slate-700 bg-slate-800 px-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Live Stream
          </span>
          <StreamStatusBadge status={isPaused ? "paused" : streamStatus} />
        </div>
        <div className="flex items-center gap-1">
          {streamStatus === "expired" ? (
            <Button
              className="h-6 border-slate-600 bg-slate-700 px-2 text-[10px] text-slate-300 shadow-none data-[hover]:bg-slate-600"
              size="small"
              variant="secondary"
              onClick={handleRestart}
            >
              Restart Stream
            </Button>
          ) : null}
          <Button
            size="small"
            variant="secondary"
            className="h-6 border-slate-600 bg-slate-700 px-2 text-[10px] text-slate-300 shadow-none data-[hover]:bg-slate-600"
            onClick={handleTogglePause}
          >
            {isPaused ? "Resume" : "Pause"}
          </Button>
          <Button
            size="small"
            variant="secondary"
            className="h-6 border-slate-600 bg-slate-700 px-2 text-[10px] text-slate-300 shadow-none data-[hover]:bg-slate-600"
            onClick={clearEntries}
          >
            Clear
          </Button>
        </div>
      </div>
      <div
        ref={scrollRef}
        className="min-h-0 flex-1 overflow-y-auto p-2 font-mono text-xs"
        onScroll={handleScroll}
      >
        {entries.length === 0 ? (
          <p className="mt-2 text-center text-slate-500">
            {streamStatus === "starting"
              ? "Waiting for stream data…"
              : "No entries"}
          </p>
        ) : (
          entries.map((entry) => <StreamEntry key={entry.id} entry={entry} />)
        )}
      </div>
    </Fragment>
  );
}

// ─── StreamStatusBadge ─────────────────────────────────────────────────────

function StreamStatusBadge({ status }: { status: LiveStreamStatus }) {
  const variants: Record<
    LiveStreamStatus,
    { className: string; label: string }
  > = {
    starting: {
      className: "bg-gray-700/40 text-gray-400 text-[10px] px-1.5 rounded",
      label: "STARTING…",
    },
    connected: {
      className: "bg-green-900/30 text-green-400 text-[10px] px-1.5 rounded",
      label: "● CONNECTED",
    },
    disconnected: {
      className: "bg-red-900/30 text-red-400 text-[10px] px-1.5 rounded",
      label: "● DISCONNECTED",
    },
    expired: {
      className: "bg-red-900/30 text-red-400 text-[10px] px-1.5 rounded",
      label: "● STREAM EXPIRED",
    },
    paused: {
      className: "bg-yellow-900/30 text-yellow-400 text-[10px] px-1.5 rounded",
      label: "⏸ PAUSED",
    },
  };

  const { className, label } = variants[status];

  return <span className={className}>{label}</span>;
}

// ─── StreamEntry ───────────────────────────────────────────────────────────

function StreamEntry({ entry }: { entry: TerminalEntry }) {
  const time = entry.timestamp.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  let formatted = entry.payload;

  try {
    formatted = JSON.stringify(JSON.parse(entry.payload), null, 2);
  } catch {
    // not JSON — render as-is
  }

  return (
    <div className="flex gap-2 py-px">
      <span className="shrink-0 text-slate-500">[{time}]</span>
      <pre className="m-0 whitespace-pre-wrap break-words text-slate-300">
        {formatted}
      </pre>
    </div>
  );
}
