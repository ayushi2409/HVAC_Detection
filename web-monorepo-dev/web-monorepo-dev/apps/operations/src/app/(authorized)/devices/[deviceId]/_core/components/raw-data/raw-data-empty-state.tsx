import { DateTime } from "luxon";
import { Fragment } from "react";

import type { RawTelemetryMeta } from "../../../../_core/services/client";

export type RawDataEmptyStateProps = {
  meta: RawTelemetryMeta;
  onJumpToLatest: (latestReceivedAt: string) => void;
};

function formatDate(iso: string): string {
  const dt = DateTime.fromISO(iso, { zone: "utc" });

  return dt.isValid ? dt.toFormat("MMM d, yyyy") : iso;
}

function formatDateTime(iso: string): string {
  const dt = DateTime.fromISO(iso, { zone: "utc" });

  return dt.isValid ? dt.toFormat("MMM d, yyyy 'at' HH:mm 'UTC'") : iso;
}

/** FR-017, FR-032: no rows in the requested window. */
export function RawDataEmptyState({
  meta,
  onJumpToLatest,
}: RawDataEmptyStateProps) {
  const hasAnyHistory = meta.latestReceivedAt !== null;

  return (
    <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
      {hasAnyHistory ? (
        <Fragment>
          <p className="m-0 text-sm font-medium text-gray-700">
            No raw messages in this window.
          </p>
          <p className="m-0 text-xs text-gray-500">
            The newest message this device has is from{" "}
            {formatDateTime(meta.latestReceivedAt as string)}.
          </p>
          <button
            type="button"
            className="text-brand-600 cursor-pointer border-none bg-transparent p-0 text-xs font-semibold underline"
            onClick={() => onJumpToLatest(meta.latestReceivedAt as string)}
          >
            Jump to it
          </button>
        </Fragment>
      ) : (
        <Fragment>
          <p className="m-0 text-sm font-medium text-gray-700">
            No raw messages exist for this device.
          </p>
          <p className="m-0 text-xs text-gray-500">
            Raw history began {formatDate(meta.historyStartsAt)}.
          </p>
        </Fragment>
      )}
      <p className="m-0 max-w-sm text-xs text-gray-400">
        The one-per-second Live Terminal stream is not part of raw history. Open
        Live Terminal to see it.
      </p>
    </div>
  );
}

export type RawHistoryStartBannerProps = {
  requestedFrom: string;
  historyStartsAt: string;
};

/** FR-014, FR-018: the requested window reaches before history began. */
export function RawHistoryStartBanner({
  requestedFrom,
  historyStartsAt,
}: RawHistoryStartBannerProps) {
  const requested = DateTime.fromISO(requestedFrom);
  const historyStart = DateTime.fromISO(historyStartsAt);

  if (
    !requested.isValid ||
    !historyStart.isValid ||
    requested >= historyStart
  ) {
    return null;
  }

  return (
    <div
      role="status"
      className="rounded-md border border-solid border-blue-200 bg-blue-50 px-3 py-2 text-xs text-blue-800"
    >
      Raw history begins {formatDate(historyStartsAt)}. Showing messages from
      that date on.
    </div>
  );
}
