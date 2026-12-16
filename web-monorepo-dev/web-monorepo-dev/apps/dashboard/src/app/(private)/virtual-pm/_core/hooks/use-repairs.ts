import { useQuery } from "@tanstack/react-query";

import { VirtualPMQueryKeys } from "../queries/queryKeys";
import { VirtualPMService } from "../services/client";

export function useRepairs(sessionId: string) {
  return useQuery({
    queryKey: VirtualPMQueryKeys.repairs(sessionId),
    queryFn: () => VirtualPMService.getRepairs(sessionId),
    enabled: Boolean(sessionId),
  });
}
