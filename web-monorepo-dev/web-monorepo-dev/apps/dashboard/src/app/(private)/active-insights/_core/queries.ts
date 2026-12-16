import type { ChartMapping } from "@nclarityai/contracts";
import {
  UseQueryOptions,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";
import orderBy from "lodash/orderBy";

import { aiFaultsKeys } from "@/core/factories/queryKeys.factory";
import type {
  ActiveInsightRow,
  AiFaultsListFilters,
  AiFaultsPage,
} from "./aiFaults.api";
import { AiFaultService } from "./service";

const activeInsightChartMeasuresKey = ["active-insights", "chart-measures"];

export function getAiFaultsQueryDefinition() {
  return {
    queryKey: aiFaultsKeys.list,
    queryFn: () => AiFaultService.getAiFaults(),
  };
}

export function useGetAiFaultsQuery(
  options?: UseQueryOptions<ActiveInsightRow[]>,
) {
  const queryDefinition = getAiFaultsQueryDefinition();

  return useQuery<ActiveInsightRow[]>({
    ...queryDefinition,
    ...options,
  });
}

/** One filter set's list, paged on `pagination.nextCursor` until `hasMore` is false. */
export function useAiFaultsInfiniteQuery(filters: AiFaultsListFilters) {
  return useInfiniteQuery<AiFaultsPage>({
    queryKey: aiFaultsKeys.listByFilters(filters),
    // Reading `signal` lets React Query abort the previous tab's request.
    queryFn: ({
      pageParam,
      signal,
    }: {
      pageParam?: string;
      signal?: AbortSignal;
    }) =>
      AiFaultService.getAiFaultsPage({ ...filters, cursor: pageParam, signal }),
    getNextPageParam: (lastPage) => lastPage.pagination.nextCursor ?? undefined,
  });
}

export function getAiFaultNotesQueryDefinition(faultId: number) {
  return {
    queryKey: aiFaultsKeys.notes(faultId),
    queryFn: async () => {
      const rows = await AiFaultService.getAiFaultNotes(faultId);

      return orderBy(rows, ["id"], ["desc"]);
    },
  };
}

export function useActiveInsightChartMeasuresQuery(
  options?: UseQueryOptions<ChartMapping[keyof ChartMapping][]>,
) {
  return useQuery({
    queryKey: activeInsightChartMeasuresKey,
    queryFn: () => AiFaultService.getChartMeasures(),
    ...options,
  });
}
