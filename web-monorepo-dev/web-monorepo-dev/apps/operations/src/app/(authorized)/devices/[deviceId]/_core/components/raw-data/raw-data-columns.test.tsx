import { render, screen } from "@testing-library/react";
import type { ICellRendererParams } from "ag-grid-community";
import { describe, expect, it } from "vitest";

import type {
  RawTelemetryGap,
  RawTelemetryRow,
} from "../../../../_core/services/client";
import {
  MessageTypeCell,
  TimestampCell,
  buildRawDataColumnDefs,
  formatMessageTime,
  toGridItems,
  type RawDataRowItem,
} from "./raw-data-columns";

const baseRow: RawTelemetryRow = {
  id: "P12345/2026/09/09/14/003512-1-88213",
  receivedAt: "2026-09-09T14:00:35.120Z",
  deviceTimestamp: "2026-09-09T13:58:00.000Z",
  deviceTimestampEnd: null,
  platform: "iotHub",
  messageType: "report",
  source: "device",
  gatewayDeviceId: null,
  sliceKey: null,
  parseStatus: "parsed",
  sizeBytes: 11842,
  payloadText: JSON.stringify({
    type: "report",
    metadata: { firmware: "2.4.1", mac: "AA:BB:CC:DD:EE:FF" },
    logs: [{ seq: 88213, power: { watts: 1180 } }],
  }),
  payloadIsReserialized: false,
  envelope: null,
  flags: [],
};

function cellParams(row: RawTelemetryRow) {
  return {
    data: { kind: "row", id: `row-${row.id}`, time: 0, row },
  } as unknown as ICellRendererParams<RawDataRowItem>;
}

describe("raw data columns", () => {
  it("leads with the device time in the building zone and mutes the received time", () => {
    render(
      <TimestampCell {...cellParams(baseRow)} timezone="America/Chicago" />,
    );

    expect(screen.getByText("Sep 9, 2026 08:58:00")).toBeInTheDocument();
    expect(
      screen.getByText("Received Sep 9, 2026 09:00:35 CDT · 155s later"),
    ).toBeInTheDocument();
  });

  it("stays in UTC when there is no building time zone", () => {
    render(<TimestampCell {...cellParams(baseRow)} timezone={null} />);

    expect(screen.getByText("Sep 9, 2026 13:58:00")).toBeInTheDocument();
    expect(
      screen.getByText("Received Sep 9, 2026 14:00:35 UTC · 155s later"),
    ).toBeInTheDocument();
  });

  it("shows a device time range and falls back to the received time", () => {
    expect(
      formatMessageTime(
        { ...baseRow, deviceTimestampEnd: "2026-09-09T14:00:00.000Z" },
        null,
      ).primary,
    ).toBe("Sep 9, 2026 13:58:00–14:00:00");

    const noDeviceTime = formatMessageTime(
      { ...baseRow, deviceTimestamp: null },
      null,
    );

    expect(noDeviceTime.primary).toBe("Sep 9, 2026 14:00:35 UTC");
    expect(noDeviceTime.secondary).toMatch(/no device time/);
  });

  it("labels a gateway slice with the gateway id and never names the platform", () => {
    render(
      <MessageTypeCell
        {...cellParams({
          ...baseRow,
          source: "gateway",
          gatewayDeviceId: "GW00042",
          sliceKey: "aaon-1",
        })}
      />,
    );

    expect(screen.getByText("Telemetry")).toBeInTheDocument();
    expect(
      screen.getByText("Slice of gateway GW00042 message"),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Pulse|IoT Hub|IoT Central/)).toBeNull();
  });

  it("defines the IoT Central style columns without filters or sorting", () => {
    const defs = buildRawDataColumnDefs(null);

    expect(defs.map((def) => def.headerName)).toEqual([
      "Timestamp",
      "Message type",
      "FW version",
      "MAC address",
      "Seq",
      "Watts",
      "Size",
    ]);
    expect(defs.some((def) => def.filter || def.sortable)).toBe(false);
  });

  it("interleaves gap bands with rows, newest first", () => {
    const gap: RawTelemetryGap = {
      start: "2026-09-09T14:05:00.000Z",
      end: "2026-09-09T14:10:00.000Z",
      reason: "storage-unavailable",
    };
    const newer: RawTelemetryRow = {
      ...baseRow,
      id: "newer",
      receivedAt: "2026-09-09T14:20:00.000Z",
    };

    expect(
      toGridItems([baseRow, newer], [gap]).map((item) => item.kind),
    ).toEqual(["row", "gap", "row"]);
  });
});
