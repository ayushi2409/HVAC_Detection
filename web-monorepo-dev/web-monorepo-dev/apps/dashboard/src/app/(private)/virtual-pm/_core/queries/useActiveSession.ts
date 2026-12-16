import { useQuery } from "@tanstack/react-query";

import { VirtualPMService } from "../services/client";
import { VirtualPMQueryKeys } from "./queryKeys";

export function useActiveSession(buildingId: string) {
  return useQuery({
    queryKey: VirtualPMQueryKeys.activeSession(buildingId),
    queryFn: () => VirtualPMService.getActiveSession(buildingId),
    enabled: !!buildingId,
  });
}
