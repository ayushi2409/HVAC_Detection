"use client";

import { Badge } from "@nclarity/ui";
import type { SupportAccessRecord } from "@nclarityai/contracts";
import { ColDef, ICellRendererParams } from "ag-grid-community";
import { DateTime } from "luxon";

// Prisma types the date fields as Date. They arrive as ISO strings.
function formatTimestamp(iso: string) {
  return DateTime.fromISO(iso).toLocaleString(DateTime.DATETIME_MED);
}

function formatDuration(record: SupportAccessRecord) {
  if (!record.endedAt) {
    return "—";
  }

  const minutes = Math.max(
    1,
    Math.round(
      DateTime.fromISO(record.endedAt as unknown as string).diff(
        DateTime.fromISO(record.startedAt as unknown as string),
        "minutes",
      ).minutes,
    ),
  );
  const hours = Math.floor(minutes / 60);

  return hours ? `${hours}h ${minutes % 60}m` : `${minutes}m`;
}

export function getSupportAccessColumns(): ColDef[] {
  return [
    {
      field: "stafferDisplayName",
      headerName: "Accessed By",
      cellRenderer: (
        props: ICellRendererParams<SupportAccessRecord, string>,
      ) => <span className="font-medium text-black/80">{props.value}</span>,
    },
    {
      field: "stafferEmail",
      headerName: "Email",
      cellRenderer: (
        props: ICellRendererParams<SupportAccessRecord, string>,
      ) => <span className="text-black/70">{props.value}</span>,
    },
    {
      field: "reason",
      headerName: "Reason",
      flex: 1,
      tooltipField: "reason",
    },
    {
      field: "startedAt",
      headerName: "Started",
      sort: "desc",
      valueFormatter: ({ value }) => formatTimestamp(value as string),
    },
    {
      field: "endedAt",
      headerName: "Ended",
      cellRenderer: (
        props: ICellRendererParams<SupportAccessRecord, string | null>,
      ) =>
        props.value ? (
          <span className="text-black/70">{formatTimestamp(props.value)}</span>
        ) : (
          <Badge color="green">Active</Badge>
        ),
    },
    {
      colId: "duration",
      headerName: "Duration",
      sortable: false,
      valueGetter: ({ data }) =>
        data ? formatDuration(data as SupportAccessRecord) : "",
    },
  ];
}
