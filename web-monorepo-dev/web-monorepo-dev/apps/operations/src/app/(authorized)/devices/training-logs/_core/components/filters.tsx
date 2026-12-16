"use client";

import {
  BuildingFiltersBar,
  CorporationWithUser,
} from "@/app/(authorized)/devices/_core/filters/components";
import { useTrainingLogsStore } from "../store";

export function TrainingLogsFilters(props: {
  corporations: CorporationWithUser[];
}) {
  const { corporations } = props;

  return (
    <BuildingFiltersBar
      store={useTrainingLogsStore}
      corporations={corporations}
      idPrefix="training-logs"
      showDateRange={false}
    />
  );
}
