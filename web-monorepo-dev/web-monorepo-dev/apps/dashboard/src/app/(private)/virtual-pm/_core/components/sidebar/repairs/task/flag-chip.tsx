"use client";

import { Badge, Tooltip } from "@nclarity/ui";
import { FlagIcon } from "@heroicons/react/24/solid";
import { DateTime } from "luxon";

import { ChartMeasuresResponse } from "@/app/(private)/equipment/[equipmentId]/details/_core/service";
import {
  GetEquipmentSnapshot,
  GetFlagsResponse,
} from "../../../../services/client";
import { getConvertedReading } from "../../../dl-item";

type FlagChipProps = {
  label: string;
  flag?: GetFlagsResponse[number];
  snapshot?: GetEquipmentSnapshot;
  snapshotNumber?: number;
  measures: ChartMeasuresResponse;
};

export function FlagChip({
  label,
  flag,
  snapshot,
  snapshotNumber,
  measures,
}: FlagChipProps) {
  const chip = (
    <span className="inline-flex">
      <Badge color="brand" size="md" className="rounded-full px-3 py-1">
        {label}
      </Badge>
    </span>
  );

  if (!flag || !snapshot) {
    return chip;
  }

  const telemetryValue = snapshot.telemetryData?.[
    flag.variableName as keyof typeof snapshot.telemetryData
  ] as number | string | undefined;
  const formattedValue = getConvertedReading(
    flag.variableName,
    measures,
    telemetryValue,
  );
  const formattedTimestamp = snapshot.timestamp
    ? DateTime.fromISO(snapshot.timestamp).toFormat("h:mm a MMM d, yyyy")
    : null;

  return (
    <Tooltip
      variant="white"
      fixedHeight={false}
      side="bottom"
      align="start"
      sideOffset={6}
      className="max-w-sm border border-solid border-gray-200 p-3"
      title={
        <div className="flex min-w-[260px] flex-col gap-2">
          {snapshotNumber && formattedTimestamp ? (
            <p className="m-0 text-sm text-gray-700">
              Snapshot #{snapshotNumber} - {formattedTimestamp}
            </p>
          ) : null}
          <div className="flex items-center justify-between gap-3">
            <p className="m-0 text-sm font-medium text-gray-900">{label}</p>
            <div className="flex items-center gap-1.5">
              <FlagIcon className="h-4 w-4 text-red-500" />
              <span className="text-sm font-bold text-red-500">
                {formattedValue}
              </span>
            </div>
          </div>
          {flag.reason ? (
            <p className="m-0 text-sm text-gray-500">{flag.reason}</p>
          ) : null}
        </div>
      }
    >
      {chip}
    </Tooltip>
  );
}
