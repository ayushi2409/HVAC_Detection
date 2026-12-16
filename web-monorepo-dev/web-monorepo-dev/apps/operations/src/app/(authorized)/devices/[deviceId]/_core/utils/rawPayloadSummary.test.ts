import { describe, expect, it } from "vitest";

import { summarizeRawPayload } from "./rawPayloadSummary";

describe("summarizeRawPayload", () => {
  it("reads firmware, mac, seq and watts from a Pulse 2.0 report", () => {
    const summary = summarizeRawPayload(
      JSON.stringify({
        type: "report",
        metadata: { ts: 1, firmware: "2.4.1", mac: "AA:BB:CC:DD:EE:FF" },
        logs: [
          { ts: 1, seq: 100, power: { watts: 1200.4 } },
          { ts: 2, seq: 101, power: { watts: 1180 } },
        ],
      }),
    );

    expect(summary).toEqual({
      firmware: "2.4.1",
      mac: "AA:BB:CC:DD:EE:FF",
      seq: "100–101",
      watts: "1180",
      logCount: 2,
    });
  });

  it("reads the flat Pulse 1.0 telemetry keys", () => {
    const summary = summarizeRawPayload(
      JSON.stringify({
        fw: "1.9.0",
        mac: "00:11:22:33:44:55",
        seq: 42,
        ts: 1725000000,
        watts: 350.25,
        "amps-1": 1.2,
      }),
    );

    expect(summary).toEqual({
      firmware: "1.9.0",
      mac: "00:11:22:33:44:55",
      seq: "42",
      watts: "350.3",
      logCount: null,
    });
  });

  it("returns dashes for text that is not a document", () => {
    expect(summarizeRawPayload("not json")).toEqual({
      firmware: null,
      mac: null,
      seq: null,
      watts: null,
      logCount: null,
    });
    expect(summarizeRawPayload("[1,2]").seq).toBeNull();
  });
});
