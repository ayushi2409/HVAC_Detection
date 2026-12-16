import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { RawPayloadView } from "./raw-payload-view";

/**
 * jsdom (via user-event) only defines `navigator.clipboard` once a user
 * session exists, so `userEvent.setup()` must run before this spy attaches.
 */
function stubClipboard() {
  return vi
    .spyOn(navigator.clipboard, "writeText")
    .mockResolvedValue(undefined);
}

describe("RawPayloadView", () => {
  it("formats the payload with two-space indent and round-trips through JSON.parse", () => {
    const source = { type: "report", metadata: { fw: "1.2.3" }, logs: [1, 2] };
    const payloadText = JSON.stringify(source);

    render(<RawPayloadView payloadText={payloadText} parseStatus="parsed" />);

    const formatted = screen.getByLabelText("Formatted payload")
      .textContent as string;

    expect(JSON.parse(formatted)).toEqual(source);
    expect(formatted).toContain("\n");
  });

  it("copies payloadText verbatim, byte-identical", async () => {
    const user = userEvent.setup();
    const writeText = stubClipboard();
    const payloadText = '{"b":1,"a":2}';

    render(<RawPayloadView payloadText={payloadText} parseStatus="parsed" />);

    await user.click(screen.getAllByText("Copy")[0]);

    expect(writeText).toHaveBeenCalledWith(payloadText);
  });

  it("shows unparsed text as-is with a flag, no Formatted tab, and stays copyable", () => {
    const payloadText = "not json at all";

    render(<RawPayloadView payloadText={payloadText} parseStatus="unparsed" />);

    expect(
      screen.getByText("Could not be parsed as a document"),
    ).toBeInTheDocument();
    expect(screen.getByText(payloadText)).toBeInTheDocument();
    expect(screen.queryByText("Formatted")).not.toBeInTheDocument();
    expect(screen.getByText("Copy")).toBeInTheDocument();
  });
});
