import { Hydrate, dehydrate } from "@tanstack/react-query";

import { SsrIntegrationsService } from "@/app/(private)/account/_core/services.ssr";
import SsrBuildingsService from "@/app/(private)/buildings/_core/service.ssr";
import { BuildingSelectorList } from "@/app/(private)/virtual-pm/_core/components/building-selector-list";
import getQueryClient from "@/app/getQueryClient";
import { integrationsKeys } from "../account/_core/integrationsKeys";
import { buildingsQueryKeys } from "../buildings/_core/queryKeys";

export default async function VirtualPM() {
  const queryClient = getQueryClient();

  await queryClient.prefetchQuery({
    queryKey: buildingsQueryKeys.list,
    queryFn: () => SsrBuildingsService.getAllBuildings(),
  });

  await queryClient.prefetchQuery({
    queryKey: integrationsKeys.buildopsSiteMappings(),
    queryFn: () => SsrIntegrationsService.getBuildOpsSiteMappings(),
  });

  const dehydratedState = dehydrate(queryClient);

  return (
    <Hydrate state={dehydratedState}>
      <div className="mt-4 flex flex-col space-y-6">
        <BuildingSelectorList />
      </div>
    </Hydrate>
  );
}
