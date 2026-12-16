import { useGetAlertRelapsesQuery } from "@nclarity/shared";
import {
  AlertSeverityIcon,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
} from "@nclarity/ui";
import {
  XMarkIcon as CloseOutlined,
  EyeIcon,
} from "@heroicons/react/24/outline";
import { DateTime } from "luxon";
import { Fragment } from "react";

import { severityColors } from "@/app/(private)/dispatcher/_core/hooks/useEquipmentStatus";
import { DateRenderer } from "@/components/DateRenderer/component";
import { AlertHistoryResponseData } from "@/core/services/alerts.service";
import { RelapsesLoading } from "@/features/insights/components/item";
import { convertMinutesToTime } from "@/features/insights/hooks/useInsightDetail";
import { getBuildingInfo } from "../../helpers";
import { useEquipmentInsightsHistory } from "../../hooks/usePulseInsightHistory";

export function DeviceAlertsHistoryList(props: {
  open: boolean;
  setClose: (open: boolean) => void;
}) {
  const { open, setClose } = props;
  const {
    alertsHistoryQuery,
    alerts: alertsFlattened,
    onItemClick,
  } = useEquipmentInsightsHistory(setClose);

  const isButtonDisabled =
    !alertsHistoryQuery.hasNextPage || alertsHistoryQuery.isFetchingNextPage;
  let buttonMessage = alertsHistoryQuery.isFetchingNextPage
    ? "Loading more..."
    : "Load More";

  buttonMessage = alertsHistoryQuery.hasNextPage
    ? buttonMessage
    : "Nothing more to load";

  return (
    <Dialog open={open} onOpenChange={setClose}>
      <DialogContent className="max-h-[700px] min-h-[400px] min-w-[800px] max-w-[800px] p-4">
        <DialogTitle className="-m-4 flex min-w-[600px] items-center justify-between rounded-t-md bg-gray-200 p-4">
          Insight History
          <IconButton variant="outlined" onClick={() => setClose(false)}>
            <CloseOutlined className="h-6 w-6" />
          </IconButton>
        </DialogTitle>
        <div className="-mx-4 mb-2 mt-4 h-[calc(100vh-200px)] overflow-y-auto px-4">
          {alertsHistoryQuery.isLoading ? (
            <ul className="divide-x-0 divide-y divide-gray-100 p-0">
              {Array.from({ length: 5 }).map((_, i) => (
                <HistoryItemSkeleton key={i} />
              ))}
            </ul>
          ) : null}
          {alertsFlattened.length === 0 && !alertsHistoryQuery.isLoading ? (
            <p>
              There are no insights for this equipment yet. Insights are
              generated when the equipment is in an abnormal state.
            </p>
          ) : null}
          {alertsFlattened.length > 0 ? (
            <ul className="divide-x-0 divide-y divide-gray-100 p-0">
              {alertsFlattened.map((alert) => (
                <HistoryItem
                  key={alert.id}
                  alert={alert}
                  onItemClick={onItemClick}
                />
              ))}
            </ul>
          ) : null}
        </div>
        <div className="grid items-center">
          <Button
            variant="outlined"
            size="small"
            disabled={isButtonDisabled}
            onClick={() => void alertsHistoryQuery.fetchNextPage()}
          >
            {buttonMessage}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function HistoryItem(props: {
  alert: AlertHistoryResponseData;
  onItemClick: (timestamp: number) => void;
}) {
  const { alert, onItemClick } = props;
  const relapsesQuery = useGetAlertRelapsesQuery({
    alertId: alert.id,
  });

  const initialTriggerDate = DateTime.fromISO(alert.time);
  const lastTriggerDate = relapsesQuery.data?.lastRelapse?._time
    ? DateTime.fromISO(relapsesQuery.data.lastRelapse._time)
    : initialTriggerDate;

  const latestTripDate = relapsesQuery.data?.count
    ? DateTime.fromISO(relapsesQuery.data.lastRelapse._time).toFormat(
        "LLL dd, yyyy 'at' h:mm a",
      )
    : initialTriggerDate.toFormat("LLL dd, yyyy 'at' h:mm a");

  let shouldDisableDetailButton = false;

  const isOlderThanTwoMonths =
    Math.abs(DateTime.fromISO(alert.time).diffNow().as("months")) > 2;

  if (isOlderThanTwoMonths) {
    shouldDisableDetailButton = true;
  }

  return (
    <li className="flex items-center justify-between gap-x-6 py-2">
      <div className="flex min-w-0 items-center gap-x-4">
        <AlertSeverityIcon
          className="h-16 w-16 text-xl"
          fill={severityColors[alert.ruleset.alert.severity ?? "general"]}
        />
        <div className="min-w-0 flex-auto">
          <p className="text-md m-0 font-bold text-gray-800">
            {alert.ruleset.alert.name}
          </p>
          {relapsesQuery.isLoading ? (
            <div className="h-4 w-24 animate-pulse rounded bg-gray-200" />
          ) : (
            <p className="m-0 text-sm text-black/60">
              Latest trip, {latestTripDate}
            </p>
          )}
          {alert.resolvedTimestamp ? (
            <p className="m-0 text-[0.75rem] leading-[0.75rem] text-black/60">
              Resolved{" "}
              <DateRenderer
                variant="caption"
                millis={alert.resolvedTimestamp}
              />
            </p>
          ) : null}
          {relapsesQuery.isLoading ? <RelapsesLoading /> : null}
          {relapsesQuery.data?.count ? (
            <Fragment>
              <p className="m-0 text-[0.75rem] text-black/60">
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
          <p className="m-0 text-[0.75rem] text-black/60">
            {getBuildingInfo(alert.equipment)
              .info.split(",")
              .slice(1)
              .join(",")}
            {" at "}
            {getBuildingInfo(alert.equipment).address}
          </p>
        </div>
      </div>
      <IconButton
        variant="outlined"
        disabled={shouldDisableDetailButton}
        onClick={() => {
          onItemClick(lastTriggerDate.toMillis() ?? 0);
        }}
      >
        <EyeIcon className="h-6 w-6 text-slate-400" />
      </IconButton>
    </li>
  );
}

function HistoryItemSkeleton() {
  return (
    <li className="flex items-center justify-between gap-x-6 py-2">
      <div className="flex min-w-0 items-center gap-x-4">
        <div className="h-16 w-16 flex-none animate-pulse rounded-full bg-gray-200" />
        <div className="min-w-0 flex-auto space-y-2">
          <div className="h-5 w-48 animate-pulse rounded bg-gray-200" />
          <div className="h-4 w-32 animate-pulse rounded bg-gray-200" />
          <div className="h-3 w-40 animate-pulse rounded bg-gray-200" />
          <div className="h-3 w-36 animate-pulse rounded bg-gray-200" />
        </div>
      </div>
      <div className="h-8 w-8 animate-pulse rounded bg-gray-200" />
    </li>
  );
}
