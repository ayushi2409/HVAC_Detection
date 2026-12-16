import type { ColDef, ICellRendererParams } from "ag-grid-community";
import { DateTime } from "luxon";

import type {
  RawTelemetryGap,
  RawTelemetryRow,
} from "../../../../_core/services/client";
import {
  summarizeRawPayload,
  type RawPayloadSummary,
} from "../../utils/rawPayloadSummary";

export type RawDataGridItem =
  | { kind: "row"; time: number; id: string; row: RawTelemetryRow }
  | { kind: "gap"; time: number; id: string; gap: RawTelemetryGap };

export type RawDataRowItem = Extract<RawDataGridItem, { kind: "row" }>;

export const MESSAGE_TYPE_LABEL: Record<
  RawTelemetryRow["messageType"],
  string
> = {
  report: "Telemetry",
  live: "Live",
  legacy: "Telemetry",
  unknown: "Unknown",
};

export function toGridItems(
  rows: RawTelemetryRow[],
  gaps: RawTelemetryGap[],
): RawDataGridItem[] {
  const rowItems: RawDataGridItem[] = rows.map((row) => ({
    kind: "row",
    time: DateTime.fromISO(row.receivedAt).toMillis(),
    id: `row-${row.id}`,
    row,
  }));
  const gapItems: RawDataGridItem[] = gaps.map((gap) => ({
    kind: "gap",
    time: DateTime.fromISO(gap.end).toMillis(),
    id: `gap-${gap.start}-${gap.end}`,
    gap,
  }));

  return [...rowItems, ...gapItems].sort((a, b) => b.time - a.time);
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;

  return `${(bytes / 1024).toFixed(1)} KB`;
}

const DATE_TIME = "MMM d, yyyy HH:mm:ss";

function inZone(iso: string, timezone: string | null): DateTime {
  const utc = DateTime.fromISO(iso, { zone: "utc" });

  if (!timezone || !utc.isValid) return utc;

  const local = utc.setZone(timezone);

  return local.isValid ? local : utc;
}

export function formatMessageTime(
  row: RawTelemetryRow,
  timezone: string | null,
): { primary: string; secondary: string } {
  const received = inZone(row.receivedAt, timezone);
  const zone = received.isValid ? received.toFormat("ZZZZ") : "UTC";
  const receivedText = received.isValid
    ? `${received.toFormat(DATE_TIME)} ${zone}`
    : row.receivedAt;

  if (!row.deviceTimestamp) {
    return {
      primary: receivedText,
      secondary: "Received time; the payload carries no device time",
    };
  }

  const start = inZone(row.deviceTimestamp, timezone);

  if (!start.isValid || !received.isValid) {
    return {
      primary: row.deviceTimestamp,
      secondary: `Received ${receivedText}`,
    };
  }

  const end = row.deviceTimestampEnd
    ? inZone(row.deviceTimestampEnd, timezone)
    : null;
  const primary = end?.isValid
    ? `${start.toFormat(DATE_TIME)}–${end.toFormat("HH:mm:ss")}`
    : start.toFormat(DATE_TIME);
  const diffSeconds = Math.round(received.diff(start, "seconds").seconds);
  const lag =
    diffSeconds >= 0 ? `${diffSeconds}s later` : `${-diffSeconds}s earlier`;

  return { primary, secondary: `Received ${receivedText} · ${lag}` };
}

const summaryCache = new WeakMap<RawTelemetryRow, RawPayloadSummary>();

export function summaryFor(row: RawTelemetryRow): RawPayloadSummary {
  const cached = summaryCache.get(row);

  if (cached) return cached;

  const summary = summarizeRawPayload(row.payloadText);

  summaryCache.set(row, summary);

  return summary;
}

type RowCellParams = ICellRendererParams<RawDataRowItem>;

function TwoLines({
  primary,
  secondary,
  primaryClassName = "text-sm font-medium text-gray-900",
}: {
  primary: string;
  secondary: string | null;
  primaryClassName?: string;
}) {
  return (
    <span className="flex flex-col leading-tight">
      <span className={primaryClassName}>{primary}</span>
      {secondary ? (
        <span className="text-[11px] text-gray-400">{secondary}</span>
      ) : null}
    </span>
  );
}

function Dash() {
  return <span className="text-gray-300">—</span>;
}

export function TimestampCell({
  data,
  timezone,
}: RowCellParams & { timezone: string | null }) {
  const row = data?.row;

  if (!row) return null;

  const time = formatMessageTime(row, timezone);

  return <TwoLines primary={time.primary} secondary={time.secondary} />;
}

export function MessageTypeCell({ data }: RowCellParams) {
  const row = data?.row;

  if (!row) return null;

  const summary = summaryFor(row);

  return (
    <span className="flex flex-col gap-1 leading-tight">
      <span className="text-xs text-gray-700">
        {MESSAGE_TYPE_LABEL[row.messageType]}
      </span>
      <span className="flex flex-wrap gap-1">
        {row.parseStatus === "unparsed" ? (
          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-700">
            unparsed
          </span>
        ) : null}
        {row.source === "gateway" && row.gatewayDeviceId ? (
          <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-600">
            Slice of gateway {row.gatewayDeviceId} message
          </span>
        ) : null}
        {summary.logCount !== null && summary.logCount > 1 ? (
          <span className="text-[11px] text-gray-400">
            {summary.logCount} logs
          </span>
        ) : null}
      </span>
    </span>
  );
}

function summaryCell(key: keyof Omit<RawPayloadSummary, "logCount">) {
  return function SummaryCell({ data }: RowCellParams) {
    const row = data?.row;

    if (!row) return null;

    const value = summaryFor(row)[key];

    return value ?? <Dash />;
  };
}

export const FirmwareCell = summaryCell("firmware");
export const MacCell = summaryCell("mac");
export const SeqCell = summaryCell("seq");
export const WattsCell = summaryCell("watts");

export function SizeCell({ data }: RowCellParams) {
  const row = data?.row;

  return row ? formatBytes(row.sizeBytes) : null;
}

export function buildRawDataColumnDefs(
  timezone: string | null,
): ColDef<RawDataGridItem>[] {
  const right = { cellClass: "flex items-center justify-end tabular-nums" };

  return [
    {
      colId: "timestamp",
      headerName: "Timestamp",
      cellRenderer: "agGroupCellRenderer",
      cellRendererParams: {
        innerRenderer: TimestampCell,
        innerRendererParams: { timezone },
        suppressCount: true,
      },
      minWidth: 330,
    },
    {
      colId: "messageType",
      headerName: "Message type",
      cellRenderer: MessageTypeCell,
      minWidth: 150,
    },
    {
      colId: "firmware",
      headerName: "FW version",
      cellRenderer: FirmwareCell,
      minWidth: 110,
    },
    {
      colId: "mac",
      headerName: "MAC address",
      cellRenderer: MacCell,
      cellClass: "flex items-center font-mono",
      minWidth: 170,
    },
    {
      colId: "seq",
      headerName: "Seq",
      cellRenderer: SeqCell,
      minWidth: 110,
      ...right,
    },
    {
      colId: "watts",
      headerName: "Watts",
      cellRenderer: WattsCell,
      minWidth: 100,
      ...right,
    },
    {
      colId: "size",
      headerName: "Size",
      cellRenderer: SizeCell,
      minWidth: 90,
      ...right,
    },
  ];
}
