import { UseQueryOptions, useQuery } from "@tanstack/react-query";
import { AxiosError } from "axios";

import { TasksService } from "@/app/(private)/(jobs-tasks)/tasks/_core/services/tasks.service";
import type { TasksListResponse } from "@/app/(private)/(jobs-tasks)/tasks/_core/types/task-list";
import { tasksKeys } from "../factories/queryKeys.factory";

export function useGetTasksQuery(
  options?: UseQueryOptions<TasksListResponse, AxiosError, TasksListResponse>,
) {
  const queryKey = tasksKeys.list;

  return useQuery<TasksListResponse, AxiosError, TasksListResponse>({
    ...options,
    onSuccess: options?.onSuccess,
    queryFn: () => TasksService.getTasks({ status: ["IN_DRAFT"] }),
    queryKey: [...queryKey],
    retry: false,
    refetchOnWindowFocus: false,
  });
}

export function useGetTasksByJobQuery(
  jobId: string,
  jobStatus?: string,
  options?: UseQueryOptions<TasksListResponse, AxiosError, TasksListResponse>,
) {
  const queryKey = tasksKeys.byJob(jobId);

  return useQuery<TasksListResponse, AxiosError, TasksListResponse>({
    ...options,
    onSuccess: options?.onSuccess,
    queryFn: () =>
      TasksService.getTasks({
        jobId,
        status:
          jobStatus && jobStatus !== "IN_DRAFT"
            ? ["PUBLISHED", "FAILED"]
            : undefined,
        expand: "building,equipment,job",
      }),
    // `jobStatus` changes what gets fetched (unfiltered while IN_DRAFT,
    // PUBLISHED/FAILED only otherwise) but wasn't part of the key, so a
    // status flip mid-session (e.g. publishing) could refetch under the
    // same cache entry and clobber already-good data with an empty result.
    queryKey: [...queryKey, jobStatus ?? null],
    enabled: (options?.enabled ?? true) && !!jobId,
    retry: false,
    refetchOnWindowFocus: false,
  });
}

export function useGetUnassignedTasksByEquipmentQuery(
  equipmentId: string,
  options?: UseQueryOptions<TasksListResponse, AxiosError, TasksListResponse>,
) {
  const queryKey = tasksKeys.byEquipment(equipmentId);

  return useQuery<TasksListResponse, AxiosError, TasksListResponse>({
    ...options,
    onSuccess: options?.onSuccess,
    queryFn: () =>
      TasksService.getTasks({
        equipmentId,
        unassigned: true,
        expand: "building,equipment",
      }),
    queryKey: [...queryKey],
    enabled: (options?.enabled ?? true) && !!equipmentId,
    retry: false,
    refetchOnWindowFocus: false,
  });
}
