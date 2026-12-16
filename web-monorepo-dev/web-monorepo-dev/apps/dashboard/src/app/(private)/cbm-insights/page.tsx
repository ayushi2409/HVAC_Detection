"use client";

import { Fragment } from "react";

import { useFeatureFlag } from "@/core/hooks/useFeatureFlag";
import { CBMBuildingTable } from "./_core/components/buildingTable/buildingTable";
import { EnrollBuildingModal } from "./_core/components/modal";

export default function CBMInsightsPage() {
  const isCBMEnabled = useFeatureFlag("cbm_insights_enablement", false);

  if (!isCBMEnabled) {
    return null;
  }

  return (
    <Fragment>
      <div className="flex items-center justify-between">
        <h1 className="m-0 text-5xl font-bold">Condition Based Maintenance</h1>
        <EnrollBuildingModal />
      </div>
      <CBMBuildingTable />
    </Fragment>
  );
}
