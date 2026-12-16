import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";

import { integrationsKeys } from "@/app/(private)/account/_core/integrationsKeys";
import { IntegrationsService } from "@/app/(private)/account/_core/services";
import { useGetBuildingQuery } from "@/app/(private)/buildings/[buildingId]/_core/hooks/useGetBuildingQuery";
import EquipmentService from "@/app/(private)/equipment/_core/service.client";
import useAuthenticationContext from "@/core/contexts/Authentication/useAuthenticationContext";

export function useGetLinkedThermostats({
  buildingId,
  isOpen,
}: {
  buildingId: string;
  isOpen: boolean;
}) {
  const { equipmentId } = useParams<{ equipmentId: string }>();
  const buildingQuery = useGetBuildingQuery(buildingId);

  const { user } = useAuthenticationContext();

  const linkedThermostatsQuery = useQuery({
    queryKey: integrationsKeys.linkedThermostats(equipmentId),
    queryFn: () => EquipmentService.getThermostatByEquipmentId({ equipmentId }),
    enabled: !!equipmentId,
  });

  const thermostatsQuery = useQuery({
    queryKey: integrationsKeys.thermostats(String(user?.data?.id ?? "")),
    queryFn: () =>
      IntegrationsService.getThermostatsBySite(
        buildingQuery.data?.pelicanSites[0].id || "",
      ),
    enabled: !!buildingQuery.data?.pelicanSites?.[0]?.id && isOpen,
  });

  return {
    linkedThermostatsQuery,
    thermostatsQuery,
  };
}
