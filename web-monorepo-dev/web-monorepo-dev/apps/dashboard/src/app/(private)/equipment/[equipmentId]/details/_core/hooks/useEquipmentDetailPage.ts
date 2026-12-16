import { xEquipmentProfiles } from "@nclarityai/contracts";
import { useSearchParams } from "next/navigation";

import useGetEquipmentProfileQuery from "@/core/queries/equipmentProfile.queries";

export function useEquipmentDetailPageHook() {
  const searchParams = useSearchParams();
  const equipmentProfileId = searchParams.get("equipmentProfileId");

  const pulseConfigQuery = useGetEquipmentProfileQuery(
    equipmentProfileId ?? "",
    {
      refetchOnWindowFocus: false,
    },
  );

  const name =
    pulseConfigQuery.data?.data.equipmentInfo.System.systemType ===
    xEquipmentProfiles.EquipmentInfoSystemType.Chiller
      ? undefined
      : pulseConfigQuery?.data?.data?.equipmentInfo?.System?.Name ?? "";

  return {
    title: name,
    pulseConfigQuery,
  };
}
