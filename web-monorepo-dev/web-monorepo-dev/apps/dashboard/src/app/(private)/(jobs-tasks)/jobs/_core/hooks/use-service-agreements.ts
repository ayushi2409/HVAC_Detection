import { useQuery } from "@tanstack/react-query";

import { JobsService } from "../services/jobs.service";

export function useServiceAgreements(buildingId?: string | null) {
  const query = useQuery({
    queryKey: ["jobs-tasks-service-agreements", buildingId],
    queryFn: () =>
      JobsService.getBuildingServiceAgreements(buildingId as string),
    enabled: Boolean(buildingId),
  });

  return {
    ...query,
    data: Array.isArray(query.data) ? query.data : [],
  };
}
