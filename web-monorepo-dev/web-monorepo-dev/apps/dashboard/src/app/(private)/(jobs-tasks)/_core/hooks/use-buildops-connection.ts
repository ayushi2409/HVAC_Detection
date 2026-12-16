import { useQuery } from "@tanstack/react-query";

import { integrationsKeys } from "@/app/(private)/account/_core/integrationsKeys";
import { IntegrationsService } from "@/app/(private)/account/_core/services";

export function useBuildOpsConnection() {
  const query = useQuery({
    queryKey: integrationsKeys.buildopsConnection(),
    queryFn: () => IntegrationsService.getBuildOpsConnection(),
  });

  return {
    ...query,
    isConnected: query.data?.status === "CONNECTED",
  };
}
