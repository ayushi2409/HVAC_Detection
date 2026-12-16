"use client";

import {
  BuildingFiltersBar,
  CorporationWithUser,
} from "@/app/(authorized)/devices/_core/filters/components";
import { useSensorQualityStore } from "../store";

// Binds the shared filter bar to this screen's store (the store is a function,
// so it can't be handed down from the server component).
export function SensorQualityFilters(props: {
  corporations: CorporationWithUser[];
}) {
  const { corporations } = props;

  return (
    <BuildingFiltersBar
      store={useSensorQualityStore}
      corporations={corporations}
      idPrefix="sensor-quality"
    />
  );
}
