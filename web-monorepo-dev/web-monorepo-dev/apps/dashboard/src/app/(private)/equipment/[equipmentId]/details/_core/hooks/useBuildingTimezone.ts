"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams, useSearchParams } from "next/navigation";

import BuildingsService from "@/app/(private)/buildings/_core/client";
import EquipmentService from "@/app/(private)/equipment/_core/service.client";
import { getBuildingTimezone } from "@/core/utils/timezone.utils";

export function useBuildingTimezone(params?: { equipmentId?: string }) {
  /* eslint-disable react-hooks/rules-of-hooks */
  const paramsId = useParams()?.equipmentId as string | undefined;

  const equipmentId = params?.equipmentId ?? paramsId;

  const searchParams = useSearchParams();

  const equipmentQuery = useQuery({
    queryKey: ["equipment", equipmentId],
    queryFn: () => EquipmentService.getEquipmentById(equipmentId ?? ""),
    enabled: !!equipmentId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const buildingQuery = useQuery({
    queryKey: ["building", searchParams.get("buildingId")],
    queryFn: () =>
      BuildingsService.getBuilding(
        searchParams.get("buildingId")! ||
          equipmentQuery.data?.buildingId ||
          "",
      ),
    enabled:
      !!searchParams.get("buildingId") || !!equipmentQuery.data?.buildingId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  let buildingTimezone: string | null = null;

  if (equipmentId) {
    buildingTimezone = equipmentQuery.data?.building
      ? getBuildingTimezone(
          equipmentQuery.data.building.latitude,
          equipmentQuery.data.building.longitude,
        )
      : null;
  } else {
    buildingTimezone = buildingQuery.data
      ? getBuildingTimezone(
          buildingQuery.data.latitude,
          buildingQuery.data.longitude,
        )
      : null;
  }

  return {
    buildingTimezone,
    building: equipmentQuery.data?.building,
    isLoading: equipmentQuery.isLoading || buildingQuery.isLoading,
    error: equipmentQuery.error || buildingQuery.error,
  };
}
