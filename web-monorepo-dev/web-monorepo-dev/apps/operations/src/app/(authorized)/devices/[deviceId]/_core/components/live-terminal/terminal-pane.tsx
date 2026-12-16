"use client";

import { Button } from "@nclarity/ui";
import {
  Fragment,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";

import {
  TerminalService,
  type ShellActionResponse,
} from "@/app/(authorized)/devices/[deviceId]/_core/services/terminal.client";
import type { TerminalEntry } from "@/app/(authorized)/devices/[deviceId]/_core/types/terminal";

const MAX_ENTRIES = 500;
const MAX_HISTORY = 50;

// ─── TerminalPane ──────────────────────────────────────────────────────────

export function TerminalPane({
  deviceId,
  isPulse2,
}: {
  deviceId: string;
  isPulse2: boolean;
}) {
  const [entries, setEntries] = useState<TerminalEntry[]>([]);
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const isAtBottomRef = useRef(true);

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

  function addEntry(entry: Omit<TerminalEntry, "id" | "timestamp">) {
    setEntries((prev) => {
      const next = [
        ...prev,
        { ...entry, id: crypto.randomUUID(), timestamp: new Date() },
      ];

      return next.length > MAX_ENTRIES
        ? next.slice(next.length - MAX_ENTRIES)
        : next;
    });
  }

  async function handleSendCommand(command: string) {
    if (!command.trim()) return;

    setCommandHistory((h) => {
      const updated = [command, ...h.filter((c) => c !== command)];

      return updated.slice(0, MAX_HISTORY);
    });

    addEntry({ type: "command", payload: command });

    try {
      const result: ShellActionResponse =
        await TerminalService.executeShellCommand(deviceId, { command });

      if (result.deviceResponse && result.deviceResponse.length > 0) {
        addEntry({
          type: "response",
          payload: result.deviceResponse.join("\n"),
        });
      } else {
        addEntry({ type: "response", payload: `Status: ${result.status}` });
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Command failed";

      addEntry({ type: "error", payload: message });
    }
  }

  return (
    <Fragment>
      <div
        ref={scrollRef}
        className="min-h-0 flex-1 overflow-y-auto p-2 font-mono text-xs"
        onScroll={handleScroll}
      >
        {entries.length === 0 ? (
          <p className="mt-2 text-center text-slate-500">
            {isPulse2
              ? "Type a command below and press Enter"
              : "Terminal not available for this device type"}
          </p>
        ) : (
          entries.map((entry) => (
            <TerminalEntryRow key={entry.id} entry={entry} />
          ))
        )}
      </div>
      {isPulse2 ? (
        <TerminalCommandInput
          commandHistory={commandHistory}
          onSend={handleSendCommand}
        />
      ) : null}
    </Fragment>
  );
}

// ─── TerminalEntryRow ──────────────────────────────────────────────────────

function TerminalEntryRow({ entry }: { entry: TerminalEntry }) {
  const time = entry.timestamp.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  const payloadClassMap: Record<TerminalEntry["type"], string> = {
    command: "text-slate-400 italic",
    response: "text-lime-400",
    error: "text-red-400",
    stream: "text-slate-300",
  };

  const payloadClass = payloadClassMap[entry.type];
  const prefix = entry.type === "command" ? "> " : "";

  return (
    <div className="flex gap-2 py-px">
      <span className="shrink-0 text-slate-500">[{time}]</span>
      {entry.type === "response" ? (
        <pre className="m-0 whitespace-pre-wrap break-words text-lime-400">
          {entry.payload}
        </pre>
      ) : (
        <span className={`${payloadClass} break-all`}>
          {prefix}
          {entry.payload}
        </span>
      )}
    </div>
  );
}

// ─── TerminalCommandInput ─────────────────────────────────────────────────

function TerminalCommandInput({
  commandHistory,
  onSend,
}: {
  commandHistory: string[];
  onSend: (command: string) => void;
}) {
  const [value, setValue] = useState("");
  const [historyIndex, setHistoryIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      if (!value.trim()) return;
      onSend(value.trim());
      setValue("");
      setHistoryIndex(-1);

      return;
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      const next = Math.min(historyIndex + 1, commandHistory.length - 1);

      setHistoryIndex(next);
      setValue(commandHistory[next] ?? "");

      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = historyIndex - 1;

      if (next < 0) {
        setHistoryIndex(-1);
        setValue("");
      } else {
        setHistoryIndex(next);
        setValue(commandHistory[next] ?? "");
      }
    }
  }

  return (
    <div className="flex shrink-0 items-center gap-2 border-t border-slate-700 bg-slate-800 px-3 py-2">
      <span className="shrink-0 font-mono text-xs text-slate-500">$</span>
      <input
        ref={inputRef}
        type="text"
        value={value}
        className="flex-1 bg-transparent font-mono text-xs text-slate-300 placeholder-slate-700 outline-none"
        placeholder="Enter command…"
        autoComplete="off"
        spellCheck={false}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
      />
      <Button
        size="small"
        variant="secondary"
        className="h-6 border-slate-600 bg-slate-700 px-3 text-[10px] text-slate-300 shadow-none data-[hover]:bg-slate-600"
        onClick={() => {
          if (!value.trim()) return;
          onSend(value.trim());
          setValue("");
          setHistoryIndex(-1);
        }}
      >
        Send
      </Button>
    </div>
  );
}
