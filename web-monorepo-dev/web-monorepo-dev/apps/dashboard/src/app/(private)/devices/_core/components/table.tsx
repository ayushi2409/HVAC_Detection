"use client";

import { AgTable } from "@nclarity/ui";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

import { agColumns } from "@/app/(private)/devices/_core/components/columns";
import { getAllDeviceQueryDefinition } from "@/app/(private)/devices/_core/queries";
import { DeviceResponseData } from "@/app/(private)/devices/_core/service";

export function DevicesListTable(props: { devices: DeviceResponseData[] }) {
  const { devices: initialDevices } = props;
  const queryDef = getAllDeviceQueryDefinition();
  const devicesQuery = useQuery({
    queryKey: queryDef.queryKey,
    queryFn: queryDef.queryFn,
    initialData: initialDevices,
  });

  const { data: devices, isLoading } = devicesQuery;
  const columnDefs = useMemo(() => agColumns, []);

  return (
    <AgTable
      rowData={devices}
      columnDefs={columnDefs}
      loading={isLoading}
      tableKey="devices-list"
    />
  );
}
