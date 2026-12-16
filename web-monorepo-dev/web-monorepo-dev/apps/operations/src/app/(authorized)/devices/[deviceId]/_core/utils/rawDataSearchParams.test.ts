import { DateTime } from "luxon";
import { describe, expect, it } from "vitest";

import {
  buildRawDataQueryString,
  earliestReachable,
  parseRawDataSearchParams,
  previousWindow,
  resolveInitialRawDataAnchor,
} from "./rawDataSearchParams";

describe("parseRawDataSearchParams / buildRawDataQueryString", () => {
  it("round-trips the pinned end through build and parse", () => {
    const qs = buildRawDataQueryString({ to: "2026-08-02T00:00:00.000Z" });
    const parsed = parseRawDataSearchParams(new URLSearchParams(qs));

    expect(parsed).toEqual({ to: "2026-08-02T00:00:00.000Z" });
  });

  it("writes nothing when the view is not pinned and drops legacy keys", () => {
    expect(buildRawDataQueryString({ to: null })).toBe("");
    expect(
      buildRawDataQueryString(
        { to: null },
        new URLSearchParams("raw=1&to=x&from=y&tab=1"),
      ),
    ).toBe("tab=1");
  });

  it("drops an invalid or missing ISO date instead of throwing", () => {
    expect(
      parseRawDataSearchParams(new URLSearchParams("to=not-a-date")).to,
    ).toBeNull();
    expect(parseRawDataSearchParams(null).to).toBeNull();
  });

  it("reads a plain record of search params the same as a URLSearchParams", () => {
    expect(
      parseRawDataSearchParams({ to: "2026-08-02T00:00:00.000Z" }),
    ).toEqual({ to: "2026-08-02T00:00:00.000Z" });
  });
});

describe("resolveInitialRawDataAnchor", () => {
  it("anchors on now, unpinned, when no end is present", () => {
    const now = DateTime.fromISO("2026-09-11T12:00:00.000Z", { zone: "utc" });

    expect(resolveInitialRawDataAnchor({ to: null }, now)).toEqual({
      to: "2026-09-11T12:00:00.000Z",
      pinned: false,
    });
  });

  it("pins the provided end", () => {
    expect(
      resolveInitialRawDataAnchor({ to: "2026-08-02T00:00:00.000Z" }),
    ).toEqual({ to: "2026-08-02T00:00:00.000Z", pinned: true });
  });
});

describe("earliestReachable / previousWindow", () => {
  const now = DateTime.fromISO("2026-09-30T00:00:00.000Z", { zone: "utc" });

  it("is history start when history began inside retention", () => {
    expect(earliestReachable("2026-09-10T17:18:08.000Z", 30, now).toISO()).toBe(
      "2026-09-10T17:18:08.000Z",
    );
  });

  it("is the retention edge when history began before it", () => {
    expect(earliestReachable("2026-01-01T00:00:00.000Z", 30, now).toISO()).toBe(
      "2026-08-31T00:00:00.000Z",
    );
  });

  it("rolls the window back 7 days and clamps to the earliest reachable", () => {
    const earliest = DateTime.fromISO("2026-09-10T17:18:08.000Z", {
      zone: "utc",
    });

    expect(
      previousWindow(
        { from: "2026-09-23T00:00:00.000Z", to: "2026-09-30T00:00:00.000Z" },
        earliest,
      ),
    ).toEqual({
      from: "2026-09-16T00:00:00.000Z",
      to: "2026-09-23T00:00:00.000Z",
    });
    expect(
      previousWindow(
        { from: "2026-09-16T00:00:00.000Z", to: "2026-09-23T00:00:00.000Z" },
        earliest,
      ),
    ).toEqual({
      from: "2026-09-10T17:18:08.000Z",
      to: "2026-09-16T00:00:00.000Z",
    });
    expect(
      previousWindow(
        { from: "2026-09-10T17:18:08.000Z", to: "2026-09-16T00:00:00.000Z" },
        earliest,
      ),
    ).toBeNull();
  });
});
