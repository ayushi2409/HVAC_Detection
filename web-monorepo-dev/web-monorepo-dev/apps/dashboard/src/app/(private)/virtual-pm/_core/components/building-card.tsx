/* eslint-disable import/no-unresolved */
"use client";

import {
  AcUnitIcon,
  Avatar,
  AvatarFallback,
  AvatarImage,
  Button,
} from "@nclarity/ui";
import {
  ChevronRightIcon,
  ClipboardDocumentListIcon,
  ExclamationCircleIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/outline";
import { useMemo } from "react";

import { BuildOpsBuildingItem } from "@/app/(private)/account/_core/services";
import { InsightType } from "@/app/(private)/active-insights/_core/aiFaults.api";
import { useGetAiFaultsQuery } from "@/app/(private)/active-insights/_core/queries";
import { BuildingsWithCustomers } from "@/app/(private)/buildings/_core/client";
import { useGetCBMConditionStatusQuery } from "@/app/(private)/cbm-insights/_core/queries";
import { useFeatureFlag } from "@/core/hooks/useFeatureFlag";

interface BuildingCardProps {
  building: BuildingsWithCustomers;
  mappingData?: BuildOpsBuildingItem;
  equipmentCount: number;
  openJobsCount: number | "WARMING";
  onSelect: () => void;
  onMap: () => void;
}

export function BuildingCard({
  building,
  mappingData,
  equipmentCount,
  openJobsCount,
  onSelect,
  onMap,
}: BuildingCardProps) {
  const isBuildOpsEnabled = useFeatureFlag("buildOps-integration");

  const isMappingPending = useMemo(() => {
    const mapped = mappingData?.equipmentStats?.mapped ?? 0;
    const total = mappingData?.equipmentStats?.total ?? 0;

    return total > 0 && mapped === 0;
  }, [mappingData]);

  const cbmStatus = useGetCBMConditionStatusQuery({ buildingId: building.id });
  const aiFaults = useGetAiFaultsQuery();

  const alertCount = useMemo(() => {
    const cbmCount = cbmStatus.data?.activeInsightsCount ?? 0;
    const aiFaultCount = (aiFaults.data ?? []).filter(
      (f) =>
        f.insight_type === InsightType.AiInsight &&
        f.equipment_details.building.id === building.id &&
        !f.is_resolved,
    ).length;

    return cbmCount + aiFaultCount;
  }, [cbmStatus.data, aiFaults.data, building.id]);

  return (
    <div
      role="button"
      tabIndex={0}
      className="flex w-full cursor-pointer items-center justify-between rounded-xl border-2 border-solid border-gray-100 bg-white p-3 transition-all hover:border-[#E1E4A] hover:shadow-sm"
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect();
        }
      }}
    >
      <div className="flex items-center space-x-4">
        <div className="relative">
          <Avatar className="h-16 w-16 rounded-xl">
            <AvatarImage src={building.image ?? ""} alt={building.name} />
            <AvatarFallback
              name={building.name}
              className="rounded-xl text-2xl font-bold"
            />
          </Avatar>
        </div>

        <div className="flex flex-col">
          <h3 className="m-0 mb-2 p-0 text-base font-normal leading-[120%] text-[#1E1823]">
            {building.name}
          </h3>

          {isBuildOpsEnabled && isMappingPending ? (
            <div className="flex items-center space-x-1 text-[#B56B17]">
              <ExclamationTriangleIcon className="h-4 w-4" />
              <p className="m-0 p-0 text-base font-normal leading-[120%]">
                Equipment Mapping is Pending
              </p>
            </div>
          ) : null}

          {isBuildOpsEnabled && !isMappingPending ? (
            <div className="flex items-center space-x-4 text-gray-400">
              <div className="flex items-center space-x-1">
                <AcUnitIcon className="h-[1.12rem] w-[1.12rem] text-[#6A7895]" />
                <p className="m-0 p-0 text-sm font-medium">{equipmentCount}</p>
              </div>

              {openJobsCount === "WARMING" ? (
                <div
                  className="flex items-center space-x-1"
                  title="Preparing maintenance data"
                >
                  <ClipboardDocumentListIcon className="h-[1.12rem] w-[1.12rem] text-[#6A7895]" />
                  <span className="h-3 w-3 animate-spin rounded-full border-2 border-gray-200 border-t-gray-400" />
                </div>
              ) : null}

              {typeof openJobsCount === "number" && openJobsCount > 0 ? (
                <div className="flex items-center space-x-1">
                  <ClipboardDocumentListIcon className="h-[1.12rem] w-[1.12rem] text-[#6A7895]" />
                  <p className="m-0 p-0 text-sm font-medium">{openJobsCount}</p>
                </div>
              ) : null}

              {alertCount > 0 ? (
                <div className="flex items-center space-x-1">
                  <ExclamationCircleIcon className="h-[1.12rem] w-[1.12rem] text-[#6A7895]" />
                  <p className="m-0 p-0 text-sm font-medium">{alertCount}</p>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>

      <div className="flex items-center space-x-4">
        {isBuildOpsEnabled && isMappingPending ? (
          <Button
            className="rounded-lg px-6 font-semibold text-white"
            onClick={(e) => {
              e.stopPropagation();
              onMap();
            }}
          >
            Map Equipment
          </Button>
        ) : null}
        <ChevronRightIcon className="h-5 w-5 text-[#0F1115]" />
      </div>
    </div>
  );
}
