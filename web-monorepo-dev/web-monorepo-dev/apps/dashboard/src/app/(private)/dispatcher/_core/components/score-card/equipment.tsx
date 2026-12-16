import { makeHumanReadableString } from "@nclarity/shared";
import { Avatar } from "@mui/material";
import { useSyncExternalStore } from "use-sync-external-store/shim";

import {
  useGetAllEquipmentQuery,
  useGetEquipmentPhotosQuery,
} from "@/core/queries/equipment.queries";
import { scoreCardStore } from "../../hooks/scoreCardStore";

export function EquipmentInfo() {
  const { data } = useSyncExternalStore(
    scoreCardStore.subscribe,
    scoreCardStore.getState,
  );

  const equipmentQuery = useGetAllEquipmentQuery();
  const equipmentPhotos = useGetEquipmentPhotosQuery(data?.equipmentId ?? "", {
    enabled: !!data?.equipmentId,
  });

  if (!data) {
    return null;
  }

  const equipment = equipmentQuery.data?.data.find(
    (equipment) => equipment.id === data.equipmentId,
  );

  if (!equipment) {
    return null;
  }

  return (
    <div className="grid grid-cols-3 gap-2">
      <h1 className="text-brand col-span-3 mb-0 text-lg">Equipment:</h1>
      <div className="col-span-1">
        <Avatar
          src={equipmentPhotos.data?.[0]?.displayUrl ?? undefined}
          variant="square"
          alt={
            equipment.equipmentProfile?.data.equipmentInfo?.System?.Name ??
            "Equipment Name"
          }
          classes={{
            root: "w-full h-full",
          }}
        />
      </div>
      <div className="col-span-2">
        <table className="table-auto text-left">
          <tbody>
            <tr>
              <th className="py-1 pr-2">Name</th>
              <td className="py-1 pl-2">
                {equipment.equipmentProfile?.data.equipmentInfo?.System?.Name}
              </td>
            </tr>
            <tr>
              <th className="py-1 pr-2">Condition</th>
              <td className="py-1 pl-2">{equipment.statusRecord.status}</td>
            </tr>
            <tr>
              <th className="py-1 pr-2">System type</th>
              <td className="py-1 pl-2">
                {makeHumanReadableString(
                  equipment.equipmentProfile?.data.equipmentInfo?.System
                    ?.systemType ?? "",
                )}
              </td>
            </tr>
            <tr>
              <th className="py-1 pr-2">Tonnage</th>
              <td className="py-1 pl-2">
                {
                  equipment.equipmentProfile?.data.equipmentInfo.System
                    ?.nominalTonnage
                }
              </td>
            </tr>
            <tr>
              <th className="py-1 pr-2">Capacity</th>
              <td className="py-1 pl-2">
                {
                  equipment.equipmentProfile?.data.equipmentInfo.System
                    .ratedCapacity
                }
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
