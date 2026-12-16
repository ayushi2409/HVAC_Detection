"use client";

import { ListAlertsByDevice } from "@nclarity/shared";
import { Button } from "@nclarity/ui";
import { HandThumbUpIcon } from "@heroicons/react/24/outline";
import { useParams } from "next/navigation";
import React from "react";

import { useFeatureFlag } from "@/core/hooks/useFeatureFlag";
import { useInsightsList } from "../../hooks/useInsightsList";
import { DeviceAlertsHistoryList } from "./history";

export function EquipmentInsights() {
  const { alertsQuery } = useInsightsList();
  const params = useParams<{ equipmentId: string }>();
  const equipmentId = params.equipmentId;
  const isActiveInsightsEnabled = useFeatureFlag(
    "active_insights_enablement",
    false,
  );

  if (alertsQuery.isLoading) {
    return (
      <InsightsListSkeleton>
        <LoadingSkeleton />
      </InsightsListSkeleton>
    );
  }

  if (alertsQuery.data?.length === 0) {
    return (
      <InsightsListSkeleton>
        <div className="grid w-full place-items-center">
          <HandThumbUpIcon className="stroke-brand-500 h-8 w-8" />
          <p className="text-sm text-gray-700">
            No insights for this equipment yet
          </p>
        </div>
      </InsightsListSkeleton>
    );
  }

  return (
    <InsightsListSkeleton>
      <ListAlertsByDevice
        equipmentId={equipmentId}
        showAiInsights={isActiveInsightsEnabled}
      />
    </InsightsListSkeleton>
  );
}

export function InsightsListSkeleton(props: { children: React.ReactNode }) {
  const { children } = props;
  const { pulseAlertHistoryDialogState } = useInsightsList();

  return (
    <div className="col-span-8 mb-8 mt-4 flex flex-col rounded-md border border-solid border-gray-50 bg-white p-4 shadow-md">
      <div className="mb-2 flex w-full items-center justify-between">
        <h2 className="m-0 text-xl font-semibold">Insights</h2>
        <div>
          <Button
            variant="outlined"
            className="text-sm"
            onClick={() => {
              pulseAlertHistoryDialogState.setOpen(true);
            }}
          >
            View History
          </Button>
          <DeviceAlertsHistoryList
            open={pulseAlertHistoryDialogState.open}
            setClose={() => {
              pulseAlertHistoryDialogState.setOpen(false);
            }}
          />
        </div>
      </div>
      <div className="flex h-full flex-wrap items-center">{children}</div>
    </div>
  );
}

export function LoadingSkeleton() {
  return (
    <div className="flex animate-pulse space-x-2">
      <div className="h-12 w-1/12 rounded-md bg-gray-200" />
      <div className="h-12 w-1/12 rounded-md bg-gray-200" />
      <div className="h-12 w-1/12 rounded-md bg-gray-200" />
    </div>
  );
}
