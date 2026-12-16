import { useQuery } from "@tanstack/react-query";

import { VirtualPMQueryKeys } from "../queries/queryKeys";
import { VirtualPMService } from "../services/client";

export function useRepairDetail(sessionId: string, repairId: string | null) {
  return useQuery({
    queryKey: VirtualPMQueryKeys.repair(sessionId, repairId ?? ""),
    queryFn: () => VirtualPMService.getRepair(sessionId, repairId as string),
    enabled: Boolean(sessionId) && Boolean(repairId),
  });
}
