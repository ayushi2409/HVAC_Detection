"use client";

import {
  BuildingFiltersBar,
  CorporationWithUser,
} from "@/app/(authorized)/devices/_core/filters/components";
import { useModelAccuracyStore } from "../store";

export function ModelAccuracyFilters(props: {
  corporations: CorporationWithUser[];
}) {
  const { corporations } = props;

  return (
    <BuildingFiltersBar
      store={useModelAccuracyStore}
      corporations={corporations}
      idPrefix="model-accuracy"
    />
  );
}
