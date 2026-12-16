import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { RawTelemetryEnvelope } from "../../../../_core/services/client";
import { RawEnvelopeStrip } from "./raw-envelope-strip";

const envelope: RawTelemetryEnvelope = {
  applicationId: "app-1",
  templateId: "urn:template:1",
  enqueuedTime: "2026-09-09T14:00:35.000Z",
  messageSource: "telemetry",
  schema: "default@v1",
  component: "thermostat",
  enrichments: { corporateId: 42 },
  telemetry: { spc1: 71 },
};

describe("RawEnvelopeStrip", () => {
  it("lists the envelope fields for an iotCentral message", () => {
    render(<RawEnvelopeStrip platform="iotCentral" envelope={envelope} />);

    expect(screen.getByText(/urn:template:1/)).toBeInTheDocument();
    expect(screen.getByText("Message source:")).toBeInTheDocument();
    expect(screen.getByText(/telemetry/)).toBeInTheDocument();
    expect(screen.getByText(/default@v1/)).toBeInTheDocument();
    expect(screen.getByText(/thermostat/)).toBeInTheDocument();
    expect(screen.getByText(/corporateId/)).toBeInTheDocument();
  });

  it("never renders the telemetry object itself", () => {
    render(<RawEnvelopeStrip platform="iotCentral" envelope={envelope} />);

    expect(screen.queryByText(/spc1/)).not.toBeInTheDocument();
    expect(screen.queryByText(/"71"/)).not.toBeInTheDocument();
  });

  it("renders nothing for an iotHub message", () => {
    const { container } = render(
      <RawEnvelopeStrip platform="iotHub" envelope={envelope} />,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it("renders nothing when there is no envelope", () => {
    const { container } = render(
      <RawEnvelopeStrip platform="iotCentral" envelope={null} />,
    );

    expect(container).toBeEmptyDOMElement();
  });
});
