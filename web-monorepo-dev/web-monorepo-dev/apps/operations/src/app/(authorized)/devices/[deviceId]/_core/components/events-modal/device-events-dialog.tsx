"use client";

import { makeHumanReadableString } from "@nclarity/shared";
import { DialogClose, DialogTitle } from "@nclarity/ui";
import { DateTime } from "luxon";
import { Fragment } from "react";

import { useDeviceEventsQuery } from "../../queries/useDeviceEventsQuery";
import { getEventTypeMeta } from "./eventTypeMeta";

function formatEventTimestamp(isoString: string): string {
  const dt = DateTime.fromISO(isoString);

  if (!dt.isValid) return "";

  return dt.toRelative({ base: DateTime.now() }) ?? "";
}

export function DeviceEventsDialog({
  deviceId,
  onClose,
}: {
  deviceId: string;
  onClose: () => void;
}) {
  const eventsQuery = useDeviceEventsQuery(deviceId);

  const events = eventsQuery.data?.pages.flatMap((page) => page.events) ?? [];

  return (
    <Fragment>
      <DialogTitle className="my-0 flex shrink-0 items-start justify-between pb-3 text-lg font-bold text-black/80">
        <div className="leading-none">
          <h1 className="my-0 text-xl">Recent Events</h1>
          <p className="my-0 text-xs font-light">
            Latest device activity, system changes, and alerts
          </p>
        </div>
        <DialogClose onClick={onClose} />
      </DialogTitle>

      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        {eventsQuery.isLoading ? (
          <p className="p-4 text-center text-sm text-gray-500">
            Loading events…
          </p>
        ) : null}

        {!eventsQuery.isLoading && eventsQuery.isError ? (
          <p className="p-4 text-center text-sm text-red-600">
            Could not load events for this device.
          </p>
        ) : null}

        {!eventsQuery.isLoading &&
        !eventsQuery.isError &&
        events.length === 0 ? (
          <p className="p-4 text-center text-sm text-gray-500">
            No events found for this device.
          </p>
        ) : null}

        {events.map((event) => {
          const { icon: Icon, colorClass } = getEventTypeMeta(event.type);

          return (
            <div
              key={event.id}
              className="flex items-start gap-3 border-0 border-b-2 border-solid border-gray-100 py-3 last:border-b-0"
            >
              <div className="min-w-0 flex-1 items-start">
                <div className="flex flex-col justify-between gap-2">
                  <p className="m-0 text-sm font-medium">{event.title}</p>
                  <p className="m-0 flex items-center gap-1 text-xs text-gray-500">
                    {event.details ? (
                      event.details
                    ) : (
                      <Fragment>
                        <Icon
                          className={`m-0 h-5 w-5 shrink-0 p-0 ${colorClass}`}
                        />
                        {makeHumanReadableString(event.type)}
                      </Fragment>
                    )}
                  </p>
                </div>
              </div>
              <span className="shrink-0 whitespace-nowrap text-xs text-gray-400">
                {formatEventTimestamp(event.createdAt)}
              </span>
            </div>
          );
        })}

        {eventsQuery.hasNextPage ? (
          <div className="flex justify-center p-3">
            <button
              type="button"
              className="text-brand-600 text-sm font-semibold disabled:opacity-50"
              disabled={eventsQuery.isFetchingNextPage}
              onClick={() => eventsQuery.fetchNextPage()}
            >
              {eventsQuery.isFetchingNextPage ? "Loading…" : "Load more"}
            </button>
          </div>
        ) : null}
      </div>
    </Fragment>
  );
}
