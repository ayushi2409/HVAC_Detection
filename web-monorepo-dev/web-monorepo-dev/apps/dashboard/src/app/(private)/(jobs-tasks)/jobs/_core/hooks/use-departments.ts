import { useQuery } from "@tanstack/react-query";

import { JobsService } from "../services/jobs.service";

export function useDepartments() {
  const query = useQuery({
    queryKey: ["jobs-tasks-departments"],
    queryFn: () => JobsService.getCatalogDepartments(),
  });

  return {
    ...query,
    data: Array.isArray(query.data) ? query.data : [],
  };
}
