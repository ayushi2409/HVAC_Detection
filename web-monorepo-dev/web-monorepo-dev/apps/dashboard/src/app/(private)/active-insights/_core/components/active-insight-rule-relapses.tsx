"use client";

import { TextButton } from "@nclarity/ui";
import type { TSDB } from "@nclarityai/contracts";
import { DateTime } from "luxon";

import { getTripInstant } from "@/features/insights/helpers/tripInstant";
import { convertMinutesToTime } from "@/features/insights/hooks/useInsightDetail";
import type { RuleInsightTrip } from "../hooks/useRuleInsightRelapses";

type ActiveInsightRuleRelapsesProps = {
  items: RuleInsightTrip[];
  buildingTimezone: string;
  isLoading: boolean;
  isError: boolean;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  onLoadMore: () => void;
};

const TRIP_FORMAT = "LLL d, yyyy, h:mm a";

type TripStatus = TSDB.QlAlertRow["status"];

const STATUS_LABEL: Record<TripStatus, { label: string; classes: string }> = {
  triggered: { label: "Unresolved", classes: "text-red-600" },
  reviewed: { label: "Reviewed", classes: "text-sky-700" },
  resolved: { label: "Resolved", classes: "text-emerald-700" },
};

function getStatusInstant(
  trip: RuleInsightTrip["trip"],
  buildingTimezone: string,
): DateTime | null {
  const millis = trip.resolvedTimestamp ?? trip.reviewedTimestamp;

  return millis
    ? DateTime.fromMillis(millis, { zone: buildingTimezone })
    : null;
}

function TripRow(props: { item: RuleInsightTrip; buildingTimezone: string }) {
  const { item, buildingTimezone } = props;
  const { trip, relapses } = item;

  const status = STATUS_LABEL[trip.status] ?? STATUS_LABEL.triggered;
  const triggeredAt = getTripInstant(trip).setZone(buildingTimezone);
  const statusAt = getStatusInstant(trip, buildingTimezone);

  return (
    <tr className="border-0 border-b border-solid border-neutral-100 last:border-b-0">
      <td className="px-3 py-2 align-top">
        <p className="m-0 whitespace-nowrap text-sm text-black/80">
          {triggeredAt.toFormat(TRIP_FORMAT)}
        </p>
        {item.isRelapsesLoading ? (
          <div className="mt-1 h-3 w-32 animate-pulse rounded bg-neutral-200" />
        ) : null}
        {relapses?.count ? (
          <p className="m-0 text-xs text-black/50">
            Relapsed {relapses.count}× ·{" "}
            {convertMinutesToTime(relapses.durationInMinutes)}
          </p>
        ) : null}
      </td>
      <td className="px-3 py-2 align-top">
        <p className="m-0 text-sm">
          <span className={`font-medium ${status.classes}`}>
            {status.label}
          </span>
          {statusAt ? (
            <span className="whitespace-nowrap text-black/70">
              {" "}
              {statusAt.toFormat(TRIP_FORMAT)}
            </span>
          ) : null}
        </p>
      </td>
    </tr>
  );
}

function TripRowSkeleton() {
  return (
    <tr className="border-0 border-b border-solid border-neutral-100 last:border-b-0">
      <td className="px-3 py-2 align-top">
        <div className="h-4 w-40 animate-pulse rounded bg-neutral-200" />
      </td>
      <td className="px-3 py-2 align-top">
        <div className="h-4 w-48 animate-pulse rounded bg-neutral-200" />
      </td>
    </tr>
  );
}

export function ActiveInsightRuleRelapses(
  props: ActiveInsightRuleRelapsesProps,
) {
  const {
    items,
    buildingTimezone,
    isLoading,
    isError,
    hasNextPage,
    isFetchingNextPage,
    onLoadMore,
  } = props;

  if (isError) {
    return (
      <p className="m-0 text-sm text-black/45">
        Unable to load the relapse history for this insight.
      </p>
    );
  }

  if (!isLoading && items.length === 0) {
    return (
      <p className="m-0 text-sm text-black/45">
        No relapse history recorded for this insight.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-neutral-100/80">
              <th className="w-1/2 px-3 py-2 text-xs font-medium text-black/50">
                Triggered on
              </th>
              <th className="px-3 py-2 text-xs font-medium text-black/50">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {isLoading
              ? Array.from({ length: 4 }).map((_, index) => (
                  <TripRowSkeleton key={index} />
                ))
              : items.map((item) => (
                  <TripRow
                    key={item.trip.id}
                    item={item}
                    buildingTimezone={buildingTimezone}
                  />
                ))}
          </tbody>
        </table>
      </div>
      {hasNextPage ? (
        <div className="text-center">
          <TextButton
            variant="outlined"
            disabled={isFetchingNextPage}
            onClick={onLoadMore}
          >
            {isFetchingNextPage ? "Loading more..." : "Load More"}
          </TextButton>
        </div>
      ) : null}
    </div>
  );
}
