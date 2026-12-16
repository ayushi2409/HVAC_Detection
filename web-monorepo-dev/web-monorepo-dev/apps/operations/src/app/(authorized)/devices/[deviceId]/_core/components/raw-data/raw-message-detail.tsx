"use client";

import type { RawTelemetryRow } from "../../../../_core/services/client";
import { RawEnvelopeStrip } from "./raw-envelope-strip";
import { RawPayloadView } from "./raw-payload-view";

export type RawMessageDetailProps = {
  row: RawTelemetryRow;
};

/** Expanded state of a message row: envelope beside the payload (FR-007), never merged into it. */
export function RawMessageDetail({ row }: RawMessageDetailProps) {
  return (
    <div className="flex flex-col gap-2 bg-gray-50 px-4 py-3 pl-12">
      <RawEnvelopeStrip platform={row.platform} envelope={row.envelope} />
      <RawPayloadView
        payloadText={row.payloadText}
        parseStatus={row.parseStatus}
      />
    </div>
  );
}
