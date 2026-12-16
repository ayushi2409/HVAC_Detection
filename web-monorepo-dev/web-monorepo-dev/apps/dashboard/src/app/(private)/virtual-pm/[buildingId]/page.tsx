import { Equipment } from "@nclarityai/contracts";
import { Hydrate, dehydrate } from "@tanstack/react-query";

import { integrationsKeys } from "@/app/(private)/account/_core/integrationsKeys";
import { SsrIntegrationsService } from "@/app/(private)/account/_core/services.ssr";
import { buildingsQueryKeys } from "@/app/(private)/buildings/_core/queryKeys";
import SsrBuildingsService from "@/app/(private)/buildings/_core/service.ssr";
import getQueryClient from "@/app/getQueryClient";
import { VirtualPmDashboard } from "../_core/components/virtual-pm-dashboard";

export default async function VirtualPMBuilding(props: {
  params: { buildingId: string };
}) {
  const queryClient = getQueryClient();
  const { params } = props;

  await queryClient.prefetchQuery({
    queryKey: buildingsQueryKeys.list,
    queryFn: () => SsrBuildingsService.getAllBuildings(),
  });

  await queryClient.prefetchQuery({
    queryKey: integrationsKeys.buildopsSiteMappings(),
    queryFn: () => SsrIntegrationsService.getBuildOpsSiteMappings(),
  });

  let equipment: Equipment[] | undefined = undefined;

  if (params.buildingId) {
    const result = await SsrBuildingsService.getEquipmentForBuilding(
      params.buildingId,
    );

    equipment = result.length > 0 ? result : undefined;
  }

  const dehydratedState = dehydrate(queryClient);

  return (
    <Hydrate state={dehydratedState}>
      <VirtualPmDashboard
        equipment={equipment}
        buildingId={params.buildingId}
      />
    </Hydrate>
  );
}
