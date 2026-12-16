"use client";

import {
  AlertDispatcherAction,
  DeviceStatusBadge,
  ListAlertsByDevice,
} from "@nclarity/shared";
import { Avatar } from "@mui/material";
import {
  xEquipmentProfiles,
  type Equipment,
  type EquipmentStatusRecord,
} from "@nclarityai/contracts";

import { BuildingsWithCustomers } from "@/app/(private)/buildings/_core/client";
import { ConditionChip } from "@/app/(private)/equipment/_core/components/conditionChip";
import { scoreCardStore } from "../../hooks/scoreCardStore";

function TableItem(props: {
  equipment: Equipment & { statusRecord: EquipmentStatusRecord };
  building: BuildingsWithCustomers;
}) {
  const { equipment, building } = props;

  const equipmentItem = building.equipment.find(
    (item) => item.id === equipment.id,
  );

  const equipmentName =
    equipmentItem?.equipmentProfile?.data?.equipmentInfo?.System.systemType !==
    xEquipmentProfiles.EquipmentInfoSystemType.Chiller
      ? equipmentItem?.equipmentProfile?.data?.equipmentInfo?.System.Name
      : undefined;

  return (
    <tr
      key={equipment.id}
      role="button"
      tabIndex={0}
      className="border-x-0 border-b border-t-0 border-solid border-neutral-200 transition-all hover:cursor-pointer hover:bg-neutral-100 focus:bg-neutral-100 focus:outline-none"
      aria-label={`View scorecard for equipment ${
        equipmentName ?? equipment.pulseId
      }`}
      onClick={() => {
        scoreCardStore.setState(() => ({
          shouldOpen: true,
          data: {
            equipmentId: equipment.id,
            buildingId: building.id,
          },
        }));
      }}
    >
      <td className="whitespace-normal px-4 py-2">
        <p className="text-brand my-0 text-sm font-semibold">
          {equipmentName ?? equipment.pulseId}
        </p>
      </td>
      <td className="whitespace-normal px-4 py-2">
        <DeviceStatusBadge deviceId={equipment.pulseId} />
      </td>
      <td className="whitespace-normal px-4 py-2">
        <ConditionChip condition={equipment.statusRecord.condition} />
      </td>
      <td className="whitespace-normal px-4 py-2">
        <ListAlertsByDevice equipmentId={equipment.id} />
      </td>
      <td className="whitespace-normal px-4 py-2">
        <AlertDispatcherAction equipmentId={equipment.id} />
      </td>
    </tr>
  );
}

export function PopupContent(props: {
  building: BuildingsWithCustomers | undefined;
}) {
  const { building } = props;

  // this shouldn't be possible, but I added it just in case
  // and for typescript to be happy
  if (!building) {
    return (
      <div className="min-w-[300px] px-4 pb-4 font-[inherit] text-base">
        <div className="text-gray-500">No building selected</div>
      </div>
    );
  }

  return (
    <div className="grid min-w-[300px] grid-cols-5 gap-4 font-[inherit] text-base">
      <div className="col-span-1 flex flex-col items-center">
        <h2 className="text-brand mb-2 mt-0 text-base">{building.name}</h2>
        <Avatar
          src={building.image as string}
          variant="square"
          classes={{ root: " w-24 h-24 rounded-md m-2" }}
          alt={building.name}
        />
        <div className="m-2 flex flex-col items-center">
          <p className="my-0 text-sm">{building.address}</p>
          <p className="my-0 text-sm">
            {[building.city, building.zipcode].join(", ")}
          </p>
          <h5 className="mt-2 text-base text-neutral-600">
            {building.customer.name}
          </h5>
        </div>
      </div>
      <div className="col-span-4 flex items-center justify-center">
        {building.equipment.length === 0 ? (
          <h2 className="text-brand text-base">No equipment yet</h2>
        ) : null}
        {building.equipment.length > 0 ? (
          <table className="w-full table-fixed border-collapse whitespace-normal border border-solid border-neutral-200 shadow-md">
            <thead>
              <tr className="border-x-0 border-b border-t-0 border-solid border-neutral-200">
                <th className="max-w-[100px] whitespace-normal bg-neutral-100 px-4 py-2 text-left">
                  Equipment Name
                </th>
                <th className="max-w-[100px] whitespace-normal bg-neutral-100 px-4 py-2 text-left">
                  Pulse Status
                </th>
                <th className="max-w-[100px] whitespace-normal bg-neutral-100 px-4 py-2 text-left">
                  Equipment Condition
                </th>
                <th className="max-w-[100px] whitespace-normal bg-neutral-100 px-4 py-2 text-left">
                  Active Insights
                </th>
                <th className="max-w-[100px] whitespace-normal bg-neutral-100 px-4 py-2 text-left">
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {building.equipment
                .sort((a, b) => {
                  const nameA =
                    a.equipmentProfile.data.equipmentInfo.System.Name || "";
                  const nameB =
                    b.equipmentProfile.data.equipmentInfo.System.Name || "";

                  return nameA.localeCompare(nameB);
                })
                .map((equipment) => (
                  <TableItem
                    key={equipment.id}
                    equipment={equipment}
                    building={building}
                  />
                ))}
            </tbody>
          </table>
        ) : null}
      </div>
    </div>
  );
}
