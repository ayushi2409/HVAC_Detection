"use client";

import { useQuery } from "@tanstack/react-query";
import { ICellRendererParams } from "ag-grid-community";

import { sensorQualityQueryKeys } from "../queryKeys";
import { SensorQualityService } from "../service.client";
import { useSensorQualityStore } from "../store";
import { SensorQualityRecord } from "./columns";

export function DeviceRecordsDetail({
  data,
}: ICellRendererParams<SensorQualityRecord>) {
  const startDate = useSensorQualityStore((state) => state.startDate);
  const endDate = useSensorQualityStore((state) => state.endDate);
  const deviceId = data?.deviceId ?? "";
  const equipmentName = data?.name ?? deviceId;
  const numberOfCircuit = data?.numberOfCircuit ?? 0;

  const recordsQuery = useQuery({
    enabled: !!deviceId,
    queryKey: sensorQualityQueryKeys.records(
      deviceId,
      numberOfCircuit,
      startDate,
      endDate,
    ),
    queryFn: () =>
      SensorQualityService.getDeviceRecords({
        deviceId,
        numberOfCircuit,
        startDate,
        endDate,
      }),
  });

  if (recordsQuery.isLoading) {
    return <div className="p-4 text-sm text-gray-500">Loading records...</div>;
  }

  if (recordsQuery.isError) {
    return (
      <div className="p-4 text-sm text-red-700">
        Failed to load records for {deviceId}.
      </div>
    );
  }

  const rows = Array.isArray(recordsQuery.data) ? recordsQuery.data : [];

  if (rows.length === 0) {
    return (
      <div className="p-4 text-sm text-gray-500">
        No records found for {deviceId}.
      </div>
    );
  }

  return (
    <div className="p-4">
      <p className="m-0 mb-2 text-sm font-semibold text-black/80">
        Missing Timestamps for {equipmentName} ({rows.length} total records)
      </p>
      <div className="max-h-64 overflow-auto">
        <table className="w-auto border-separate border-spacing-0 text-sm">
          <thead>
            <tr>
              <th className="sticky top-0 z-10 border-0 border-b border-solid border-gray-200 bg-white py-2 pl-3 pr-32 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                Timestamp
              </th>
              <th className="sticky top-0 z-10 border-0 border-b border-solid border-gray-200 bg-white px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                Affected Sensor
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.timestamp}>
                <td className="whitespace-nowrap border-0 border-b border-solid border-gray-100 py-2 pl-3 pr-32 text-gray-700">
                  {row.timestamp}
                </td>
                <td className="border-0 border-b border-solid border-gray-100 px-3 py-2 text-gray-700">
                  {row.fields.join(", ")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
