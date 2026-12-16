import { xEquipmentProfiles } from "@nclarityai/contracts";

import { RefrigerantRow } from "@/app/(private)/equipment/[equipmentId]/details/_core/components/gauges/refrigerantRow";
import { TagCategory } from "@/app/(private)/equipment/_core/service.client";
import { getEquipmentByIdQueryDef } from "@/core/queries/equipment.queries";
import { getTagsByEquipmentQueryDefinition } from "@/core/queries/equipmentProfile.queries";
import { KeyValueRow } from "./keyValueRow";

export async function SystemProfileCard(props: {
  equipmentId: string;
  equipmentProfile: xEquipmentProfiles.EquipmentProfile;
}) {
  const { equipmentId, equipmentProfile } = props;

  const tagsByEquipmentIdQueryDefinition =
    getTagsByEquipmentQueryDefinition(equipmentId);
  const tagByEquipment = await tagsByEquipmentIdQueryDefinition.queryFn();

  const equipmentQuery = getEquipmentByIdQueryDef(equipmentId);
  const equipment = await equipmentQuery.queryFn();
  const systemProfile = equipmentProfile.systemProfile;

  function getSystemType(systemType: string) {
    const systemTypeMap2: Record<string, string> = {
      AirConditioning: "A/C",
      "Heat Pump": "H/P",
    };

    return systemTypeMap2[systemType];
  }

  const areaServedTags =
    tagByEquipment?.filter((tag) => tag.category === TagCategory.AreaServed) ??
    [];

  const equipmentInfo = equipmentProfile.data
    ?.equipmentInfo as xEquipmentProfiles.EquipmentInfo;

  return (
    <div className="col-span-4 flex min-h-[18rem] flex-col items-center justify-around rounded-md bg-white p-2 shadow-md">
      <div className="w-full">
        <h6 className="m-0 text-center text-base font-semibold">
          System Profile
        </h6>
        <div className="flex w-full flex-col items-center justify-center">
          <KeyValueRow label="Building" value={equipment?.building?.name} />
          <KeyValueRow
            label="Area served"
            value={areaServedTags?.map((area) => area.description).join(", ")}
          />
          {equipmentProfile.data?.equipmentInfo?.System?.systemType ? (
            <KeyValueRow
              label="System type"
              value={`${
                equipmentProfile.data?.equipmentInfo?.System?.systemType
              }, ${getSystemType(systemProfile?.systemType ?? "")}`}
            />
          ) : (
            <KeyValueRow
              label="System type"
              value={getSystemType(systemProfile?.systemType ?? "")}
            />
          )}

          <KeyValueRow
            label="Cooling capacity"
            value={equipmentProfile.data?.equipmentInfo?.System.nominalTonnage
              ?.toString()
              .concat(" Tons")}
          />
          <RefrigerantRow refrigerantId={systemProfile?.refrigerantId} />
          <KeyValueRow
            label="Condenser type"
            value={systemProfile?.condenserEfficiencyValue}
          />
          <KeyValueRow
            label="Condenser voltage"
            value={
              equipmentInfo.kind === xEquipmentProfiles.ProfileDataKind.Chiller
                ? "N/A"
                : equipmentInfo.Condenser.NominalVoltage
            }
          />

          <KeyValueRow
            label="Indoor metering device"
            value={systemProfile?.meteringDeviceType}
          />
          <KeyValueRow
            label="Furnace type"
            value={
              equipmentProfile.data.equipmentInfo.kind ===
              xEquipmentProfiles.ProfileDataKind.Packaged
                ? (
                    equipmentProfile.data?.equipmentInfo
                      ?.System as xEquipmentProfiles.PackageSystemsEquipmentInfoSystem
                  )?.furnaceUnitType
                : "N/A"
            }
          />
          <KeyValueRow
            label="Heating capacity"
            value={equipmentProfile.data?.equipmentInfo?.System?.ratedCapacity
              ?.toString()
              .concat(" Btu")}
          />
        </div>
      </div>
    </div>
  );
}
