import { useQuery } from "@tanstack/react-query";

import { jobsKeys } from "@/core/factories/queryKeys.factory";
import { JobsService } from "../../../jobs/_core/services/jobs.service";

export type EntityDraftJob = {
  id: string;
  title: string;
  jobType: string | null;
};

export function useJobsForEquipment(equipmentId?: string) {
  const jobsQuery = useQuery({
    queryKey: jobsKeys.listForEquipment(equipmentId ?? "", "IN_DRAFT"),
    queryFn: () =>
      JobsService.getJobs({
        equipmentId,
        status: "IN_DRAFT",
        expand: "jobDetails",
        shouldPaginate: true,
      }),
    enabled: Boolean(equipmentId),
  });

  const jobs: EntityDraftJob[] = (jobsQuery.data?.data ?? []).map((job) => ({
    id: job.id,
    title: job.title,
    jobType: job.jobDetails?.jobTagName ?? null,
  }));

  return {
    data: jobs,
    isLoading: jobsQuery.isLoading,
    error: jobsQuery.error,
  };
}
