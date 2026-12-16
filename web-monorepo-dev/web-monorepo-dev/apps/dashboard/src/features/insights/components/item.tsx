import {
  alertTriggerStatusColorMap,
  makeHumanReadableString,
  useGetAlertRelapsesQuery,
} from "@nclarity/shared";
import { Badge, IconButton } from "@nclarity/ui";
import { EyeIcon } from "@heroicons/react/24/outline";
import { AlertTriggerStatus } from "@nclarityai/contracts";
import { useRouter, useSearchParams } from "next/navigation";
import { Fragment } from "react";

import { useBuildingTimezone } from "@/app/(private)/equipment/[equipmentId]/details/_core/hooks/useBuildingTimezone";
import { DateRenderer } from "@/components/DateRenderer/component";
import { AlertHistoryByAlertId } from "@/core/services/alerts.service";
import { TelemetryIdPopper } from "@/features/insights/components/popperWithTelemetryId";
import { getTripInstant } from "@/features/insights/helpers/tripInstant";
import { convertMinutesToTime } from "@/features/insights/hooks/useInsightDetail";

export function InsightHistoryItem(props: {
  item: AlertHistoryByAlertId;
  profileId: string;
}) {
  const { item: alert, profileId } = props;
  const router = useRouter();
  const pageParams = useSearchParams();
  const relapsesQuery = useGetAlertRelapsesQuery({
    alertId: alert.id,
  });

  const { buildingTimezone } = useBuildingTimezone({
    equipmentId: alert.equipmentId,
  });

  if (!alert) {
    return null;
  }

  const initialTriggerDate = getTripInstant(alert);
  const lastTriggerDate = relapsesQuery.data?.lastRelapse
    ? getTripInstant(relapsesQuery.data.lastRelapse)
    : initialTriggerDate;

  let shouldDisableDetailButton = false;

  const isOlderThanThreeMonths =
    Math.abs(initialTriggerDate.diffNow().as("months")) > 3;

  if (isOlderThanThreeMonths) {
    shouldDisableDetailButton = true;
  }

  const handleDetailClick = () => {
    const searchParams = new URLSearchParams();

    searchParams.set("from", lastTriggerDate.minus({ minutes: 30 }).toISO());
    searchParams.set("to", lastTriggerDate.plus({ minutes: 30 }).toISO());
    searchParams.set("equipmentProfileId", profileId);
    const equipmentId = pageParams.get("equipmentId");

    router.push(`/equipment/${equipmentId}/details?${searchParams.toString()}`);
  };

  const latestTripDate = lastTriggerDate.toBuildingTime(
    buildingTimezone as string,
  );

  return (
    <li className="relative flex justify-between gap-x-6 rounded-md p-2 hover:bg-gray-50">
      <div className="grid min-w-0 gap-x-4 gap-y-1">
        <div>
          {relapsesQuery.isLoading ? (
            <div className="h-4 w-24 animate-pulse rounded bg-gray-200" />
          ) : (
            <p className="m-0 text-sm text-gray-800">
              Latest trip, {latestTripDate}
            </p>
          )}
          {relapsesQuery.isLoading ? <RelapsesLoading /> : null}
          {relapsesQuery.data?.count ? (
            <Fragment>
              <p className="m-0 inline-block text-[0.75rem] text-black/60">
                First tripped{" "}
                <DateRenderer
                  variant="caption"
                  millis={initialTriggerDate.toMillis()}
                />
              </p>
              <p className="m-0 text-[0.75rem] text-black/60">
                Relapsed {relapsesQuery.data.count} times for a total of{" "}
                {convertMinutesToTime(relapsesQuery.data.durationInMinutes)}
              </p>
            </Fragment>
          ) : null}
        </div>
        <div>
          <Badge color={alertTriggerStatusColorMap[alert.status]}>
            {makeHumanReadableString(
              alert.status === AlertTriggerStatus.TRIGGERED
                ? "Unresolved"
                : alert.status ?? "Unresolved",
            )}
          </Badge>
        </div>
      </div>

      {relapsesQuery.isLoading ? (
        <div className="flex items-center justify-center gap-2">
          <div className="h-6 w-6 animate-pulse rounded bg-gray-200" />
          <div className="h-6 w-6 animate-pulse rounded bg-gray-200" />
        </div>
      ) : (
        <div className="flex items-center justify-center gap-2">
          <TelemetryIdPopper
            alert={alert}
            lastRelapse={relapsesQuery.data?.lastRelapse}
          />
          <IconButton
            variant="outlined"
            className="border-none"
            disabled={shouldDisableDetailButton}
            onClick={handleDetailClick}
          >
            <EyeIcon className="h-6 w-6 text-slate-400" />
          </IconButton>
        </div>
      )}
    </li>
  );
}

export function RelapsesLoading() {
  return (
    <div className="mb-1 mt-1 flex animate-pulse flex-col justify-between gap-y-1">
      <div className="h-3 w-40 rounded-md bg-gray-200" />
      <div className="h-3 w-56 rounded-md bg-gray-200" />
    </div>
  );
}
