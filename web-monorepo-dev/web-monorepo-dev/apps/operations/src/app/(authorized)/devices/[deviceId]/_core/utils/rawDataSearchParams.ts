import { DateTime } from "luxon";

export const RAW_DATA_MAX_WINDOW_DAYS = 7;
export const RAW_DATA_RETENTION_DAYS = 30;

export type RawDataWindow = {
  from: string;
  to: string;
};

export type RawDataAnchor = {
  to: string;
  pinned: boolean;
};

export type RawDataSearchParamsInput =
  | Record<string, string | string[] | undefined>
  | URLSearchParams
  | null
  | undefined;

function readParam(
  searchParams: RawDataSearchParamsInput,
  key: string,
): string | undefined {
  if (!searchParams) return undefined;

  if (searchParams instanceof URLSearchParams) {
    return searchParams.get(key) ?? undefined;
  }

  const value = searchParams[key];

  return Array.isArray(value) ? value[0] : value;
}

export function parseRawDataSearchParams(
  searchParams: RawDataSearchParamsInput,
): { to: string | null } {
  const toParam = readParam(searchParams, "to");

  return { to: toParam && DateTime.fromISO(toParam).isValid ? toParam : null };
}

export function resolveInitialRawDataAnchor(
  parsed: { to: string | null },
  now: DateTime = DateTime.utc(),
): RawDataAnchor {
  if (parsed.to) {
    return { to: parsed.to, pinned: true };
  }

  return { to: now.toUTC().toISO() as string, pinned: false };
}

export function earliestReachable(
  historyStartsAt: string | null | undefined,
  retentionDays: number = RAW_DATA_RETENTION_DAYS,
  now: DateTime = DateTime.utc(),
): DateTime {
  const retentionStart = now.toUTC().minus({ days: retentionDays });
  const historyStart = historyStartsAt
    ? DateTime.fromISO(historyStartsAt, { zone: "utc" })
    : null;

  if (historyStart?.isValid && historyStart > retentionStart) {
    return historyStart;
  }

  return retentionStart;
}

export function previousWindow(
  current: RawDataWindow,
  earliest: DateTime,
): RawDataWindow | null {
  const currentFrom = DateTime.fromISO(current.from, { zone: "utc" });

  if (!currentFrom.isValid || currentFrom <= earliest) return null;

  const from = DateTime.max(
    currentFrom.minus({ days: RAW_DATA_MAX_WINDOW_DAYS }),
    earliest,
  );

  if (from >= currentFrom) return null;

  return { from: from.toISO() as string, to: currentFrom.toISO() as string };
}

export function buildRawDataQueryString(
  state: { to: string | null },
  existingParams?: URLSearchParams,
): string {
  const params = new URLSearchParams(existingParams?.toString());

  params.delete("raw");
  params.delete("from");

  if (state.to) {
    params.set("to", state.to);
  } else {
    params.delete("to");
  }

  return params.toString();
}
