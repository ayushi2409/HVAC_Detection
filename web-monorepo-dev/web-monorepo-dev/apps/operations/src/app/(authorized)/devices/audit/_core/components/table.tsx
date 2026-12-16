"use client";

import { AgTable } from "@nclarity/ui";
import { Building } from "@nclarityai/contracts";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

import { useGetCorporationQuery } from "@/app/(authorized)/devices/_core/hooks/useGetCorporationQuery";
import useGetAllEquipmentQuery from "@/app/(authorized)/devices/_core/queries/useGetAllEquipment";
import { devicesAuditQueryKeys } from "../queryKeys";
import { DevicesAuditService } from "../service.client";
import { useDeviceAuditStore } from "../store";
import { deviceAuditGridColumns } from "./columns";
import { NoDataRecords } from "./noData";

export function DevicesAuditTable() {
  const selectedBuilding = useDeviceAuditStore(
    (state) => state.selectedBuilding,
  );
  const selectedCorporation = useDeviceAuditStore(
    (state) => state.selectedCorporation,
  );
  const equipmentQuery = useGetAllEquipmentQuery(
    {
      excludes: ["device", "profile"],
    },
    {
      enabled: selectedCorporation !== undefined,
    },
  );
  const corporationQuery = useGetCorporationQuery(
    selectedCorporation?.id?.toString(),
  );

  const equipmentMap = useMemo(() => {
    if (!equipmentQuery.isSuccess) {
      return new Map<string, Building>();
    }

    const map = new Map<string, Building>();

    equipmentQuery.data.equipment.forEach((item) => {
      map.set(item.id, item.building);
    });

    return map;
  }, [equipmentQuery.data, equipmentQuery.isSuccess]);

  // Get building IDs for the selected corporation
  const selectedBuildingIds = useMemo(() => {
    if (!selectedCorporation || !corporationQuery.data) {
      return [];
    }

    if (selectedBuilding) {
      return [selectedBuilding.id];
    }

    return corporationQuery.data.customers
      .map((item) => item.customerBuildings.map((building) => building.id))
      .flat();
  }, [selectedCorporation, corporationQuery.data, selectedBuilding]);

  const devicesAuditData = useQuery({
    enabled: equipmentQuery.isSuccess && selectedCorporation !== undefined,
    queryKey: devicesAuditQueryKeys.list(selectedBuildingIds),
    queryFn: () => DevicesAuditService.getLastDataPoint(selectedBuildingIds),
    select: (telemetry) => {
      // map to add each building to the telemetry record for filtering
      const mapped =
        telemetry?.map((item) => {
          const building = equipmentMap.get(item.equipmentId ?? "");
          const currentEquipment = equipmentQuery.data?.equipment.find(
            (equipment) => equipment.id === item.equipmentId,
          );

          return {
            ...item,
            equipmentId: item.equipmentId,
            equipmentProfileId: currentEquipment?.documentId,
            building,
          };
        }) ?? [];

      return mapped;
    },
  });

  const data = devicesAuditData.data;

  // Show placeholder when no corporation is selected
  if (!selectedCorporation) {
    return (
      <div className="rounded-md bg-white p-8 text-center shadow-md">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
          <svg
            className="h-8 w-8 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-4m-5 0H3m2 0h4M9 7h6m-6 4h6m-6 4h6"
            />
          </svg>
        </div>
        <h3 className="mb-2 text-lg font-medium text-gray-900">
          Select a Corporation
        </h3>
        <p className="text-gray-500">
          Please select a corporation from the filter above to view device audit
          data. This helps improve performance by loading only the relevant
          data.
        </p>
      </div>
    );
  }

  if (equipmentQuery.isLoading) {
    return (
      <div className="animate-pulse">
        <div className="mt-4 grid place-items-center">
          <p className="mt-4 text-gray-500">Loading equipment data...</p>
        </div>
      </div>
    );
  }

  if (corporationQuery.isLoading) {
    return (
      <div className="animate-pulse">
        <div className="mt-4 grid place-items-center">
          <p className="mt-4 text-gray-500">Loading equipment data...</p>
        </div>
      </div>
    );
  }

  if (equipmentQuery.isError) {
    return (
      <div className="rounded-md bg-red-50 p-4 shadow-md">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg
              className="h-5 w-5 text-red-400"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-red-800">
              Error loading equipment data
            </h3>
            <p className="mt-1 text-sm text-red-700">
              There was an error loading the equipment data. Please try
              refreshing the page.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (devicesAuditData.isLoading) {
    return (
      <div className="animate-pulse">
        <div className="mt-4 grid place-items-center">
          <div className="h-96 w-full rounded-md bg-gray-200" />
          <p className="mt-4 text-gray-500">Loading device audit data...</p>
        </div>
      </div>
    );
  }

  if (devicesAuditData.isError) {
    return (
      <div className="rounded-md bg-red-50 p-4 shadow-md">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg
              className="h-5 w-5 text-red-400"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-red-800">
              Error loading device data
            </h3>
            <p className="mt-1 text-sm text-red-700">
              There was an error loading the device audit data. Please try
              selecting a different corporation or refreshing the page.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="rounded-md bg-white p-8 text-center shadow-md">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
          <svg
            className="h-8 w-8 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
        </div>
        <h3 className="mb-2 text-lg font-medium text-gray-900">
          No Device Data Found
        </h3>
        <p className="text-gray-500">
          No device audit data was found for the selected corporation
          {selectedBuilding ? " and building" : ""}. This could mean there are
          no devices configured or no recent data available.
        </p>
      </div>
    );
  }

  return (
    <AgTable
      tableKey="devices-audit"
      rowData={data}
      columnDefs={deviceAuditGridColumns}
      loading={devicesAuditData.isLoading}
      noDataElement={NoDataRecords}
      autoSizeStrategy={{
        type: "fitCellContents",
      }}
    />
  );
}
