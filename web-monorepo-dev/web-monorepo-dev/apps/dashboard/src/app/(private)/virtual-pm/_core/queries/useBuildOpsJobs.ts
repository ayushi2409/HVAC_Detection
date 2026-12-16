import { useQuery } from "@tanstack/react-query";

import { VirtualPMService } from "../services/client";
import { VirtualPMQueryKeys } from "./queryKeys";

// Cold-cache reads come back as an explicit WARMING state instead of hanging
// to a timeout (contracts/maintenance-jobs.md) — poll until it resolves.
const JOBS_WARMING_POLL_INTERVAL_MS = 3000;

export function useBuildOpsJobs(buildingId: string, enabled: boolean = true) {
  return useQuery({
    queryKey: VirtualPMQueryKeys.buildOpsJobs(buildingId),
    queryFn: () => VirtualPMService.getBuildOpsJobs(buildingId),
    refetchOnWindowFocus: false,
    enabled: enabled,
    refetchInterval: (data) =>
      data?.status === "WARMING" ? JOBS_WARMING_POLL_INTERVAL_MS : false,
  });
}
