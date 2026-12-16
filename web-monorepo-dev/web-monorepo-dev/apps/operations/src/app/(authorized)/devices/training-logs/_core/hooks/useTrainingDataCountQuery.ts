"use client";

import { useQuery } from "@tanstack/react-query";

import { TrainingLogsService } from "../service.client";

export function useTrainingDataCountQuery() {
  return useQuery({
    queryKey: ["training-logs", "data-count"],
    queryFn: () => TrainingLogsService.getTrainingDataCount(),
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });
}
