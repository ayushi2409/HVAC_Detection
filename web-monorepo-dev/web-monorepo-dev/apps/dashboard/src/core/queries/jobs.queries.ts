import { UseQueryOptions, useQuery } from "@tanstack/react-query";
import { AxiosError } from "axios";

import { JobsService } from "@/app/(private)/(jobs-tasks)/jobs/_core/services/jobs.service";
import type { CreatedJob } from "@/app/(private)/(jobs-tasks)/jobs/_core/types/create-job";
import {
  ACTIVE_JOB_STATUSES,
  type JobsListResponse,
} from "@/app/(private)/(jobs-tasks)/jobs/_core/types/job-list";
import { jobsKeys } from "../factories/queryKeys.factory";

export function useGetJobsQuery(
  options?: UseQueryOptions<JobsListResponse, AxiosError, JobsListResponse>,
) {
  const queryKey = jobsKeys.list;

  return useQuery<JobsListResponse, AxiosError, JobsListResponse>({
    ...options,
    onSuccess: options?.onSuccess,
    queryFn: () => JobsService.getJobs({ status: ACTIVE_JOB_STATUSES }),
    queryKey: [...queryKey],
    retry: false,
    refetchOnWindowFocus: false,
  });
}

export function useGetJobDetailQuery(
  jobId: string | null,
  options?: UseQueryOptions<CreatedJob, AxiosError, CreatedJob>,
) {
  return useQuery<CreatedJob, AxiosError, CreatedJob>({
    ...options,
    onSuccess: options?.onSuccess,
    queryFn: () => JobsService.getJobDetail(jobId!),
    queryKey: jobsKeys.detail(jobId ?? ""),
    enabled: Boolean(jobId),
    retry: false,
    refetchOnWindowFocus: false,
  });
}
