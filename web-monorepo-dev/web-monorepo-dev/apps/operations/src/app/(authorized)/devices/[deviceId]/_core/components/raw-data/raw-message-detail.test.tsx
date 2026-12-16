import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { RawTelemetryRow } from "../../../../_core/services/client";
import { RawMessageDetail } from "./raw-message-detail";

const source = { type: "report", metadata: { firmware: "2.4.1" }, logs: [] };

const row: RawTelemetryRow = {
  id: "P12345/2026/09/09/14/003512-1-88213",
  receivedAt: "2026-09-09T14:00:35.120Z",
  deviceTimestamp: null,
  deviceTimestampEnd: null,
  platform: "iotCentral",
  messageType: "legacy",
  source: "device",
  gatewayDeviceId: null,
  sliceKey: null,
  parseStatus: "parsed",
  sizeBytes: 300,
  payloadText: JSON.stringify(source),
  payloadIsReserialized: true,
  envelope: { templateId: "dtmi:pulse:one;1", messageSource: "telemetry" },
  flags: [],
};

describe("RawMessageDetail", () => {
  it("renders the envelope strip beside a formatted payload that round-trips", () => {
    render(<RawMessageDetail row={row} />);

    expect(screen.getByText("dtmi:pulse:one;1")).toBeInTheDocument();

    const formatted = screen.getByLabelText("Formatted payload")
      .textContent as string;

    expect(JSON.parse(formatted)).toEqual(source);
  });
});
