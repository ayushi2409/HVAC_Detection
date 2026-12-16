"use client";

import { useMemo } from "react";

import { useSensorQualityQuery } from "../hooks/useSensorQualityQuery";

export function SensorQualitySummary() {
  const { selectedCorporation, sensorQualityData } = useSensorQualityQuery();

  const { zeroRecordDeviceCount, totalDeviceCount } = useMemo(() => {
    const records = sensorQualityData.data ?? [];

    return {
      zeroRecordDeviceCount: records.filter(
        (record) => record.totalRecords === 0,
      ).length,
      totalDeviceCount: records.length,
    };
  }, [sensorQualityData.data]);

  if (!selectedCorporation || sensorQualityData.isLoading) {
    return null;
  }

  return (
    <div className="border-brand-500 flex shrink-0 items-stretch rounded-md border border-solid bg-white">
      <div className="flex w-32 flex-col items-center justify-center px-4 py-2">
        <span className="mb-1 text-center text-sm text-black/80">
          Zero Record
          <br />
          Device Count
        </span>
        <span className="text-center text-lg font-semibold text-black/80">
          {zeroRecordDeviceCount}
        </span>
      </div>
      <div className="bg-brand-500 w-px self-stretch" />
      <div className="flex w-32 flex-col items-center justify-center px-4 py-2">
        <span className="mb-1 text-center text-sm text-black/80">
          Total
          <br />
          Device Count
        </span>
        <span className="text-center text-lg font-semibold text-black/80">
          {totalDeviceCount}
        </span>
      </div>
    </div>
  );
}
