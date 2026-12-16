export type RawPayloadSummary = {
  firmware: string | null;
  mac: string | null;
  seq: string | null;
  watts: string | null;
  logCount: number | null;
};

const EMPTY_SUMMARY: RawPayloadSummary = {
  firmware: null,
  mac: null,
  seq: null,
  watts: null,
  logCount: null,
};

type Json = Record<string, unknown>;

function isObject(value: unknown): value is Json {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asText(value: unknown): string | null {
  if (typeof value === "string") return value.length > 0 ? value : null;
  if (typeof value === "number" && Number.isFinite(value)) return String(value);

  return null;
}

function formatWatts(value: unknown): string | null {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;

  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

function seqRange(first: unknown, last: unknown): string | null {
  const firstText = asText(first);
  const lastText = asText(last);

  if (firstText === null && lastText === null) return null;
  if (firstText === null || lastText === null || firstText === lastText) {
    return lastText ?? firstText;
  }

  return `${firstText}–${lastText}`;
}

function summarizeReport(payload: Json): RawPayloadSummary {
  const metadata = isObject(payload.metadata) ? payload.metadata : {};
  const logs = Array.isArray(payload.logs) ? payload.logs.filter(isObject) : [];
  const firstLog = logs[0];
  const lastLog = logs[logs.length - 1];
  const power = lastLog && isObject(lastLog.power) ? lastLog.power : null;

  return {
    firmware: asText(metadata.firmware) ?? asText(metadata.fw),
    mac: asText(metadata.mac),
    seq: seqRange(firstLog?.seq, lastLog?.seq),
    watts: formatWatts(power?.watts),
    logCount: logs.length,
  };
}

function summarizeFlat(payload: Json): RawPayloadSummary {
  return {
    firmware: asText(payload.fw) ?? asText(payload.firmware),
    mac: asText(payload.mac),
    seq: asText(payload.seq),
    watts: formatWatts(payload.watts),
    logCount: null,
  };
}

export function summarizeRawPayload(payloadText: string): RawPayloadSummary {
  let payload: unknown;

  try {
    payload = JSON.parse(payloadText);
  } catch {
    return EMPTY_SUMMARY;
  }

  if (!isObject(payload)) return EMPTY_SUMMARY;

  if (Array.isArray(payload.logs) || isObject(payload.metadata)) {
    return summarizeReport(payload);
  }

  return summarizeFlat(payload);
}
