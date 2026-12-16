"use client";

import { makeHumanReadableString } from "@nclarity/shared";
import { EquipmentIcon } from "@nclarity/ui";
import { EquipmentType, xEquipmentProfiles } from "@nclarityai/contracts";
import { DateTime } from "luxon";
import Image from "next/image";

import { useFetchRefrigerantsList } from "@/app/(private)/equipment/[equipmentId]/edit/_core/hooks/useRefrigerantsList";
import { EquipmentMetadataLoading } from "@/app/(private)/virtual-pm/_core/components/equipment-loading";
import { useInspectedEquipmentStore } from "@/app/(private)/virtual-pm/_core/store/inspected-equipment";
import { getEquipmentDisplayName } from "@/core/helpers/getEquipmentDisplayName";
import {
  useGetEquipmentByIdQuery,
  useGetEquipmentPhotosQuery,
} from "@/core/queries/equipment.queries";
import { setInspectedEquipmentInfo } from "../store/use-export-list";

function isPackagedEquipment(
  equipmentInfo: PrismaJson.EquipmentInfo,
): equipmentInfo is PrismaJson.PackagedEquipmentInfo {
  const kind = equipmentInfo.kind ?? EquipmentType.Packaged;

  return kind === EquipmentType.Packaged;
}

export function VpmEquipmentMetadata() {
  const { inspectedEquipmentId } = useInspectedEquipmentStore();

  const equipmentQuery = useGetEquipmentByIdQuery(inspectedEquipmentId!, {
    enabled: !!inspectedEquipmentId,
    onSuccess: (res) => {
      setInspectedEquipmentInfo(res);
    },
  });
  const equipmentPhotosQuery = useGetEquipmentPhotosQuery(
    inspectedEquipmentId!,
    {
      enabled: !!inspectedEquipmentId,
    },
  );
  const refrigerantListQuery = useFetchRefrigerantsList();

  if (!inspectedEquipmentId) {
    return null;
  }

  if (equipmentQuery.isLoading) {
    return <EquipmentMetadataLoading />;
  }

  if (!equipmentQuery.data) {
    return null;
  }

  const equipment = equipmentQuery.data;
  const equipmentInfo = equipment.profile.data.equipmentInfo;
  const systemProfile = equipment.profile.systemProfile;

  // Get refrigerant name
  const refrigerant = refrigerantListQuery.data?.find(
    (item) => item.refrigerantId === systemProfile?.refrigerantId,
  );

  // Calculate age from inServiceDate
  const getEquipmentAge = () => {
    if (!equipment.profile.inServiceDate) return "N/A";

    const inServiceDate = DateTime.fromISO(
      equipment.profile.inServiceDate.toString(),
    );
    const now = DateTime.now();
    const years = Math.floor(now.diff(inServiceDate, "years").years);

    return years > 0 ? `${years} years` : "< 1 year";
  };

  const modelNumber = isPackagedEquipment(equipment.profile.data.equipmentInfo)
    ? (equipmentInfo as PrismaJson.PackagedEquipmentInfo).Condenser?.ModelNumber
    : (equipmentInfo as xEquipmentProfiles.ChillerEquipmentInfo).modelNumber;

  const brand = isPackagedEquipment(equipment.profile.data.equipmentInfo)
    ? (equipmentInfo as xEquipmentProfiles.PackagedEquipmentInfo).Condenser
        ?.Manufacturer
    : (equipmentInfo as xEquipmentProfiles.ChillerEquipmentInfo).manufacturer;

  return (
    <div className="rounded-3 border border-solid border-gray-200 bg-white p-6">
      <div className="flex items-start justify-between">
        <div className="w-full">
          <div className="mb-4 flex justify-between">
            <h3 className="m-0 text-xl font-bold text-gray-900">
              {getEquipmentDisplayName(equipment)}
            </h3>
          </div>
          <div className="flex w-full justify-between">
            <div className="grid w-[80%] grid-cols-2 gap-x-4 gap-y-6 text-sm md:grid-cols-4">
              <dl className="m-0 flex items-baseline gap-x-2">
                <dt className="m-0 text-gray-600"> Brand: </dt>
                <dd className="m-0 font-semibold">{brand ?? "N/A"}</dd>
              </dl>
              <dl className="m-0 flex items-baseline gap-x-2">
                <dt className="m-0 text-gray-600"> Model: </dt>
                <dd className="m-0 max-w-[215px] truncate font-semibold">
                  {modelNumber ?? "N/A"}
                </dd>
              </dl>
              <dl className="m-0 flex items-baseline gap-x-2">
                <dt className="m-0 text-gray-600"> Tons:</dt>
                <dd className="m-0 font-semibold">
                  {equipmentInfo?.System?.nominalTonnage ?? "N/A"}
                </dd>
              </dl>
              <dl className="m-0 flex items-baseline gap-x-2">
                <dt className="m-0 text-gray-600"> Refrigerant:</dt>
                <dd className="m-0 font-semibold">
                  {refrigerant?.name ?? "N/A"}
                </dd>
              </dl>
              <dl className="m-0 flex items-baseline gap-x-2">
                <dt className="m-0 text-gray-600"> Age: </dt>
                <dd className="m-0 font-semibold"> {getEquipmentAge()} </dd>
              </dl>
              <dl className="m-0 flex items-baseline gap-x-2">
                <dt className="m-0 text-gray-600"> Metering Dev: </dt>
                <dd className="m-0 font-semibold">
                  {systemProfile?.meteringDeviceType
                    ? makeHumanReadableString(systemProfile.meteringDeviceType)
                    : "N/A"}
                </dd>
              </dl>
              <dl className="m-0 flex items-baseline gap-x-2">
                <dt className="m-0 text-gray-600"> System Type: </dt>
                <dd className="m-0 font-semibold">
                  {equipmentInfo?.System?.systemType
                    ? makeHumanReadableString(equipmentInfo.System.systemType)
                    : "N/A"}
                </dd>
              </dl>
              <dl className="m-0 flex items-baseline gap-x-2">
                <dt className="m-0 text-gray-600"> Capacity: </dt>
                <dd className="m-0 font-semibold">
                  {equipmentInfo?.System?.ratedCapacity
                    ? `${equipmentInfo.System.ratedCapacity} BTU`
                    : "N/A"}
                </dd>
              </dl>
            </div>
            <div className="flex items-center justify-between">
              {equipmentPhotosQuery.data?.[0]?.displayUrl ? (
                <Image
                  src={equipmentPhotosQuery.data[0].displayUrl}
                  alt={equipmentInfo?.System?.Name ?? "Equipment"}
                  width={80}
                  height={50}
                  className="rounded object-cover"
                />
              ) : (
                <div className="flex h-12 w-14 items-center justify-center rounded bg-gray-100">
                  <EquipmentIcon className="h-8 w-8 text-gray-400" />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
