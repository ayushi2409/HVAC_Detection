import { useQuery } from "@tanstack/react-query";

import { JobsService } from "../services/jobs.service";
import type { JobTypeCategory } from "../types/create-job";

export function useJobTypes(category?: JobTypeCategory) {
  const query = useQuery({
    queryKey: ["jobs-tasks-job-types", category ?? ""],
    queryFn: () => JobsService.getCatalogJobTypes(category),
  });

  return {
    ...query,
    data: Array.isArray(query.data) ? query.data : [],
  };
}
