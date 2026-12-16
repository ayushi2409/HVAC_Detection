export type TerminalEntry = {
  id: string;
  timestamp: Date;
  payload: string;
  type: "stream" | "command" | "response" | "error";
};

export type LiveStreamStatus =
  | "starting"
  | "connected"
  | "disconnected"
  | "expired"
  | "paused";

export type SocketStatus =
  | "connecting"
  | "connected"
  | "disconnected"
  | "failed";

export type TerminalPaneState = {
  entries: TerminalEntry[];
  commandHistory: string[];
  historyIndex: number;
};

export type LiveStreamPaneState = {
  entries: TerminalEntry[];
  status: LiveStreamStatus;
  isPaused: boolean;
  socketStatus: SocketStatus;
  lastEventAt: Date | null;
};
