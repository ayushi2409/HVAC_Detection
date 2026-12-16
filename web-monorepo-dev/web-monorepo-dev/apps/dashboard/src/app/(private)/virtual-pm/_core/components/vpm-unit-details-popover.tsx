"use client";

import { makeHumanReadableString } from "@nclarity/shared";
import { LinearProgress } from "@nclarity/ui";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@nclarity/ui/popover/component";
import { InformationCircleIcon } from "@heroicons/react/24/outline";
import {
  Equipment,
  EquipmentType,
  xEquipmentProfiles,
} from "@nclarityai/contracts";
import { DateTime } from "luxon";
import React, { useState } from "react";

import { useFetchRefrigerantsList } from "@/app/(private)/equipment/[equipmentId]/edit/_core/hooks/useRefrigerantsList";
import useGetEquipmentProfileQuery from "@/core/queries/equipmentProfile.queries";

interface VpmUnitDetailsPopoverProps {
  equipment: Equipment;
}

function UnitDetailsTooltip({ equipment }: { equipment: Equipment }) {
  const profileQuery = useGetEquipmentProfileQuery(equipment.documentId);
  const refrigerantListQuery = useFetchRefrigerantsList();

  if (profileQuery.isLoading) {
    return (
      <div className="p-5">
        <LinearProgress />
      </div>
    );
  }

  const profile = profileQuery.data;

  if (!profile) return null;

  const equipmentInfo = profile.data.equipmentInfo;
  const systemProfile = profile.systemProfile;

  const refrigerant = refrigerantListQuery.data?.find(
    (item) => item.refrigerantId === systemProfile?.refrigerantId,
  );

  const getEquipmentAge = () => {
    if (!profile.inServiceDate) return "N/A";

    const inServiceDate = DateTime.fromISO(profile.inServiceDate.toString());
    const now = DateTime.now();
    const years = Math.floor(now.diff(inServiceDate, "years").years);

    return years > 0 ? `${years} years` : "< 1 year";
  };

  const isPackaged =
    (equipmentInfo.kind ?? EquipmentType.Packaged) === EquipmentType.Packaged;

  const modelNumber = isPackaged
    ? (equipmentInfo as PrismaJson.PackagedEquipmentInfo).Condenser?.ModelNumber
    : (equipmentInfo as xEquipmentProfiles.ChillerEquipmentInfo).modelNumber;

  const brand = isPackaged
    ? (equipmentInfo as PrismaJson.PackagedEquipmentInfo).Condenser
        ?.Manufacturer
    : (equipmentInfo as xEquipmentProfiles.ChillerEquipmentInfo).manufacturer;

  const details = [
    { label: "Brand:", value: brand ?? "N/A" },
    { label: "Model:", value: modelNumber ?? "N/A" },
    { label: "Tons:", value: equipmentInfo?.System?.nominalTonnage ?? "N/A" },
    { label: "Refrigerant:", value: refrigerant?.name ?? "N/A" },
    { label: "Age:", value: getEquipmentAge() },
    {
      label: "Metering Dev:",
      value: systemProfile?.meteringDeviceType
        ? makeHumanReadableString(systemProfile.meteringDeviceType)
        : "N/A",
    },
    {
      label: "System Type:",
      value: equipmentInfo?.System?.systemType
        ? makeHumanReadableString(equipmentInfo.System.systemType)
        : "N/A",
    },
    {
      label: "Capacity:",
      value: equipmentInfo?.System?.ratedCapacity
        ? `${equipmentInfo.System.ratedCapacity} BTU`
        : "N/A",
    },
  ];

  return (
    <div className="p-5">
      <h3 className="m-0 mb-4 text-xl font-bold text-gray-900">Unit Details</h3>
      <div className="flex flex-col gap-3">
        {details.map((detail) => (
          <div key={detail.label} className="grid grid-cols-2 items-center">
            <span className="text-base text-gray-500">{detail.label}</span>
            <span className="text-base font-bold text-gray-900">
              {detail.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function VpmUnitDetailsPopover({
  equipment,
}: VpmUnitDetailsPopoverProps) {
  const [open, setOpen] = useState(false);
  const timeoutRef = React.useRef<NodeJS.Timeout | null>(null);

  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setOpen(true), 150);
  };

  const handleMouseLeave = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setOpen(false), 200);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        asChild
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
      >
        <div className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-gray-100">
          <InformationCircleIcon className="h-5 w-5 text-gray-900" />
        </div>
      </PopoverTrigger>
      <PopoverContent
        align="center"
        side="bottom"
        sideOffset={8}
        className="w-[320px] rounded-2xl border border-gray-100 bg-white p-0 shadow-[0_20px_50px_rgba(0,0,0,0.15)] transition-all duration-200 ease-out data-[state=closed]:-translate-y-2 data-[state=open]:translate-y-0 data-[state=closed]:scale-95 data-[state=open]:scale-100 data-[state=closed]:opacity-0 data-[state=open]:opacity-100"
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <UnitDetailsTooltip equipment={equipment} />
      </PopoverContent>
    </Popover>
  );
}
