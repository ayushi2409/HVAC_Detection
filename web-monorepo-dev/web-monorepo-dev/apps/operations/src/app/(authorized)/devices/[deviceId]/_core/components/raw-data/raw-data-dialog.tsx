"use client";

import { Button, DialogClose, DialogTitle, Switch, toast } from "@nclarity/ui";
import { ArrowPathIcon } from "@heroicons/react/24/outline";
import { HTTPError } from "ky";
import { DateTime } from "luxon";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { RawTelemetryMeta } from "../../../../_core/services/client";
import {
  RAW_TELEMETRY_PAGE_SIZE,
  rawTelemetryQueryKeys,
  useRawTelemetryQuery,
} from "../../queries/useRawTelemetryQuery";
import {
  earliestReachable,
  type RawDataAnchor,
} from "../../utils/rawDataSearchParams";
import { toGridItems } from "./raw-data-columns";
import { RawDataEmptyState } from "./raw-data-empty-state";
import { RawDataGrid } from "./raw-data-grid";
import { FOLLOW_INACTIVITY_REASON, useFollow } from "./useFollow";

export type RawDataDialogProps = {
  deviceId: string;
  deviceTypeName: string;
  gatewayId: string | null;
  anchor: RawDataAnchor;
  onAnchorChange: (to: string) => void;
  onBackToLatest: () => void;
  onClose: () => void;
};

function endOfHistoryLabel(meta: RawTelemetryMeta): string {
  const historyStart = DateTime.fromISO(meta.historyStartsAt, { zone: "utc" });
  const earliest = earliestReachable(meta.historyStartsAt, meta.retentionDays);

  if (historyStart.isValid && earliest.equals(historyStart)) {
    return `Raw history begins ${historyStart.toFormat("MMM d, yyyy")}`;
  }

  return `Older messages are past the ${meta.retentionDays}-day retention`;
}

function ListFooter({
  rowCount,
  isFetchingNextPage,
  hasNextPage,
  endLabel,
  onLoadOlder,
}: {
  rowCount: number;
  isFetchingNextPage: boolean;
  hasNextPage: boolean;
  endLabel: string;
  onLoadOlder: () => void;
}) {
  const count = `${rowCount} message${rowCount === 1 ? "" : "s"} loaded`;

  if (isFetchingNextPage) {
    return <span>{count} · Loading older messages…</span>;
  }

  if (hasNextPage) {
    return (
      <span>
        {count} · Scroll for older messages or{" "}
        <button
          type="button"
          className="text-brand-600 cursor-pointer border-none bg-transparent p-0 text-xs font-semibold"
          onClick={onLoadOlder}
        >
          load older
        </button>
      </span>
    );
  }

  return (
    <span>
      {count} · {endLabel}
    </span>
  );
}

export function RawDataDialog({
  deviceId,
  deviceTypeName,
  gatewayId,
  anchor,
  onAnchorChange,
  onBackToLatest,
  onClose,
}: RawDataDialogProps) {
  const [followEnabled, setFollowEnabled] = useState(false);
  const [followStoppedReason, setFollowStoppedReason] = useState<string | null>(
    null,
  );
  const [announcement, setAnnouncement] = useState("");
  const previousRowIdsRef = useRef<string[]>([]);

  const isPinnedInPast =
    anchor.pinned &&
    DateTime.fromISO(anchor.to) < DateTime.utc().minus({ minutes: 2 });

  const query = useRawTelemetryQuery(deviceId, anchor);

  const handleFollowDisable = useCallback((reason: string) => {
    setFollowEnabled(false);
    setFollowStoppedReason(reason);
  }, []);

  const pages = useMemo(() => query.data?.pages ?? [], [query.data]);
  const rows = useMemo(() => pages.flatMap((page) => page.rows), [pages]);
  const meta = pages[0]?.meta ?? null;

  const { registerActivity } = useFollow({
    deviceId,
    queryKey: rawTelemetryQueryKeys.list(deviceId, anchor),
    from: meta?.window.from ?? null,
    enabled: followEnabled,
    onDisable: handleFollowDisable,
  });

  const gaps = useMemo(() => {
    const seen = new Set<string>();

    return pages
      .flatMap((page) => page.meta.gaps ?? [])
      .filter((gap) => {
        const key = `${gap.start}-${gap.end}`;

        if (seen.has(key)) return false;
        seen.add(key);

        return true;
      });
  }, [pages]);

  const items = useMemo(() => toGridItems(rows, gaps), [rows, gaps]);

  const { hasNextPage, isFetchingNextPage, fetchNextPage } = query;
  const isFillingFirstScreen =
    !query.isLoading &&
    !query.isError &&
    rows.length < RAW_TELEMETRY_PAGE_SIZE &&
    hasNextPage === true;

  useEffect(() => {
    if (isFillingFirstScreen && !isFetchingNextPage) void fetchNextPage();
  }, [isFillingFirstScreen, isFetchingNextPage, fetchNextPage]);

  useEffect(() => {
    const currentIds = rows.map((r) => r.id);
    const newIds = currentIds.filter(
      (id) => !previousRowIdsRef.current.includes(id),
    );

    if (
      previousRowIdsRef.current.length > 0 &&
      newIds.length > 0 &&
      followEnabled
    ) {
      setAnnouncement(
        `${newIds.length} new message${newIds.length === 1 ? "" : "s"} arrived`,
      );
    }

    previousRowIdsRef.current = currentIds;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows]);

  useEffect(() => {
    if (followStoppedReason) {
      setAnnouncement(followStoppedReason);
    }
  }, [followStoppedReason]);

  useEffect(() => {
    document.addEventListener("pointermove", registerActivity);
    document.addEventListener("keydown", registerActivity);

    return () => {
      document.removeEventListener("pointermove", registerActivity);
      document.removeEventListener("keydown", registerActivity);
    };
  }, [registerActivity]);

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied");
    } catch {
      toast.error("Could not copy the link");
    }
  }

  function handleFollowToggle(next: boolean) {
    setFollowStoppedReason(null);
    setFollowEnabled(next);
    if (next) registerActivity();
  }

  function handleJumpToLatest(latestReceivedAt: string) {
    const to = DateTime.fromISO(latestReceivedAt, { zone: "utc" }).plus({
      minutes: 1,
    });

    onAnchorChange(to.toISO() as string);
  }

  const errorStatus =
    query.error instanceof HTTPError ? query.error.response.status : null;
  const errorMessage =
    errorStatus === 503
      ? "Raw history is temporarily unavailable."
      : "Could not load raw history for this device.";

  const showSkeleton =
    query.isLoading || (rows.length === 0 && isFillingFirstScreen);
  const showEmpty =
    !showSkeleton && !query.isError && meta !== null && rows.length === 0;
  const showGrid = !showSkeleton && !query.isError && rows.length > 0;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <DialogTitle className="my-0 flex shrink-0 items-start justify-between bg-gray-50 p-4 text-lg font-bold text-black/80">
        <div className="min-w-0 leading-none">
          <h1 className="my-0 text-xl">Raw Data</h1>
          <p className="my-0 text-sm font-light">
            Device: <span className="font-bold">{deviceId}</span>
            {deviceTypeName ? (
              <span className="ml-2 text-xs text-gray-500">
                {deviceTypeName}
              </span>
            ) : null}
            {gatewayId ? (
              <span className="ml-2 text-xs text-gray-500">
                via gateway {gatewayId}
              </span>
            ) : null}
          </p>
          {anchor.pinned ? (
            <p className="my-0 text-xs font-light text-gray-500">
              Messages up to{" "}
              {DateTime.fromISO(anchor.to, { zone: "utc" }).toFormat(
                "MMM d, yyyy HH:mm 'UTC'",
              )}
              {" · "}
              <button
                type="button"
                className="text-brand-600 cursor-pointer border-none bg-transparent p-0 text-xs font-semibold underline"
                onClick={onBackToLatest}
              >
                Back to latest
              </button>
            </p>
          ) : null}
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <Button
            type="button"
            variant="outlined"
            size="small"
            aria-label="Refresh"
            title="Refresh"
            disabled={query.isRefetching}
            onClick={() => query.refetch()}
          >
            <ArrowPathIcon
              className={`h-4 w-4 ${query.isRefetching ? "animate-spin" : ""}`}
            />
          </Button>
          <Button
            type="button"
            variant="outlined"
            size="small"
            onClick={handleCopyLink}
          >
            Copy link
          </Button>
          <div className="flex items-center gap-2 text-xs font-normal text-gray-600">
            <span>Follow</span>
            <div
              title={
                isPinnedInPast
                  ? "Follow works only while showing the latest messages"
                  : undefined
              }
            >
              <Switch
                aria-label="Follow new messages"
                checked={followEnabled}
                disabled={isPinnedInPast}
                onCheckedChange={handleFollowToggle}
              />
            </div>
          </div>
          <DialogClose onClick={onClose} />
        </div>
      </DialogTitle>

      {followStoppedReason ? (
        <p
          className="m-0 shrink-0 border-b border-gray-100 px-4 py-2 text-xs text-amber-700"
          role="status"
        >
          {followStoppedReason === FOLLOW_INACTIVITY_REASON
            ? FOLLOW_INACTIVITY_REASON
            : followStoppedReason}
        </p>
      ) : null}

      <div className="flex min-h-0 flex-1 flex-col">
        {showSkeleton ? (
          <div className="flex flex-col gap-2 p-4">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="h-10 animate-pulse rounded-md bg-gray-100"
              />
            ))}
          </div>
        ) : null}

        {!showSkeleton && query.isError ? (
          <div className="flex flex-col items-center gap-2 py-10 text-center">
            <p className="m-0 text-sm text-red-600">{errorMessage}</p>
            <Button
              type="button"
              variant="secondary"
              size="small"
              onClick={() => query.refetch()}
            >
              Retry
            </Button>
          </div>
        ) : null}

        {showEmpty && meta ? (
          <RawDataEmptyState meta={meta} onJumpToLatest={handleJumpToLatest} />
        ) : null}

        {showGrid ? (
          <RawDataGrid
            items={items}
            timezone={meta?.timezone ?? null}
            hasNextPage={hasNextPage ?? false}
            isFetchingNextPage={isFetchingNextPage}
            keepReadingRowInPlace={followEnabled}
            onLoadMore={() => fetchNextPage()}
            onActivity={registerActivity}
          />
        ) : null}

        {showGrid ? (
          <div className="flex shrink-0 justify-center border-t border-gray-100 py-2 text-xs text-gray-400">
            <ListFooter
              rowCount={rows.length}
              isFetchingNextPage={isFetchingNextPage}
              hasNextPage={hasNextPage ?? false}
              endLabel={meta ? endOfHistoryLabel(meta) : "No older messages"}
              onLoadOlder={() => fetchNextPage()}
            />
          </div>
        ) : null}
      </div>

      <div aria-live="polite" className="sr-only">
        {announcement}
      </div>
    </div>
  );
}
