import { useQuery } from "@tanstack/react-query";

import { integrationsKeys } from "@/app/(private)/account/_core/integrationsKeys";
import EquipmentService from "@/app/(private)/equipment/_core/service.client";

export function useGetThermostatSchedule({
  equipmentId,
}: {
  equipmentId: string;
}) {
  const scheduleQuery = useQuery({
    queryKey: integrationsKeys.thermostatSchedule(equipmentId),
    queryFn: () => EquipmentService.getThermostatsSchedule(equipmentId),
    enabled: !!equipmentId,
  });

  return {
    scheduleQuery,
  };
}
