import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import type { RawTelemetryMeta } from "../../../../_core/services/client";
import {
  RawDataEmptyState,
  RawHistoryStartBanner,
} from "./raw-data-empty-state";

const baseMeta: RawTelemetryMeta = {
  timezone: "America/Chicago",
  historyStartsAt: "2026-08-01T00:00:00.000Z",
  retentionDays: 30,
  latestReceivedAt: null,
  window: { from: "2026-09-01T00:00:00.000Z", to: "2026-09-02T00:00:00.000Z" },
  gaps: [],
};

describe("RawDataEmptyState", () => {
  it("says the window is empty and offers to jump to the latest message when one exists outside it", async () => {
    const user = userEvent.setup();
    const onJumpToLatest = vi.fn();
    const meta: RawTelemetryMeta = {
      ...baseMeta,
      latestReceivedAt: "2026-08-15T00:00:00.000Z",
    };

    render(<RawDataEmptyState meta={meta} onJumpToLatest={onJumpToLatest} />);

    expect(
      screen.getByText("No raw messages in this window."),
    ).toBeInTheDocument();
    expect(screen.getByText(/Aug 15, 2026/)).toBeInTheDocument();

    await user.click(screen.getByText("Jump to it"));

    expect(onJumpToLatest).toHaveBeenCalledWith("2026-08-15T00:00:00.000Z");
  });

  it("says the device has no raw messages at all and states when history began", () => {
    render(<RawDataEmptyState meta={baseMeta} onJumpToLatest={vi.fn()} />);

    expect(
      screen.getByText("No raw messages exist for this device."),
    ).toBeInTheDocument();
    expect(screen.getByText(/Aug 1, 2026/)).toBeInTheDocument();
    expect(screen.queryByText("Jump to it")).not.toBeInTheDocument();
  });

  it("always says the live stream is not part of raw history", () => {
    render(<RawDataEmptyState meta={baseMeta} onJumpToLatest={vi.fn()} />);

    expect(screen.getByText(/Live Terminal stream/)).toBeInTheDocument();
  });
});

describe("RawHistoryStartBanner", () => {
  it("shows a banner when the requested from is before history began", () => {
    render(
      <RawHistoryStartBanner
        requestedFrom="2026-07-01T00:00:00.000Z"
        historyStartsAt="2026-08-01T00:00:00.000Z"
      />,
    );

    expect(screen.getByRole("status")).toHaveTextContent(
      /Raw history begins Aug 1, 2026/,
    );
  });

  it("renders nothing when the requested from is on or after history began", () => {
    const { container } = render(
      <RawHistoryStartBanner
        requestedFrom="2026-08-15T00:00:00.000Z"
        historyStartsAt="2026-08-01T00:00:00.000Z"
      />,
    );

    expect(container).toBeEmptyDOMElement();
  });
});
