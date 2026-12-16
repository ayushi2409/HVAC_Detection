import type {
  RawTelemetryEnvelope,
  RawTelemetryPlatform,
} from "../../../../_core/services/client";

export type RawEnvelopeStripProps = {
  platform: RawTelemetryPlatform;
  envelope: RawTelemetryEnvelope | null;
};

const ENVELOPE_FIELDS: { key: keyof RawTelemetryEnvelope; label: string }[] = [
  { key: "templateId", label: "Template" },
  { key: "messageSource", label: "Message source" },
  { key: "schema", label: "Schema" },
  { key: "component", label: "Component" },
  { key: "enqueuedTime", label: "Enqueued (source)" },
];

function formatEnvelopeValue(value: unknown): string {
  if (value === null || value === undefined) return "—";
  if (typeof value === "string") return value;

  return JSON.stringify(value);
}

/** FR-007: envelope fields sit beside the payload, never merged into it. */
export function RawEnvelopeStrip({
  platform,
  envelope,
}: RawEnvelopeStripProps) {
  if (platform !== "iotCentral" || !envelope) return null;

  const fields = ENVELOPE_FIELDS.filter(
    (field) => envelope[field.key] !== undefined,
  );
  const enrichments = envelope.enrichments;

  if (fields.length === 0 && !enrichments) return null;

  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1 rounded-md bg-gray-50 px-3 py-2 text-xs text-gray-600">
      {fields.map((field) => (
        <span key={field.key}>
          <span className="font-medium text-gray-500">{field.label}:</span>{" "}
          {formatEnvelopeValue(envelope[field.key])}
        </span>
      ))}
      {enrichments ? (
        <span>
          <span className="font-medium text-gray-500">Enrichments:</span>{" "}
          {formatEnvelopeValue(enrichments)}
        </span>
      ) : null}
    </div>
  );
}
