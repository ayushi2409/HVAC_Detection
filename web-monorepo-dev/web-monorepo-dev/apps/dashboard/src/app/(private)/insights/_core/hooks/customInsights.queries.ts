import { CompositeRule } from "@nclarityai/contracts";
import {
  UseInfiniteQueryOptions,
  UseQueryOptions,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";
import { AxiosError } from "axios";

import { customInsightsKeys } from "@/core/factories/queryKeys.factory";
import {
  CustomInsightsService,
  GetRulesResponse,
  GetRulesResponseData,
} from "../service";

type UseGetInsightsQuery = UseQueryOptions<GetRulesResponseData>;

export function getRulesQueryDefinition() {
  const queryKey = customInsightsKeys.list;

  return {
    queryKey: queryKey,
    queryFn: CustomInsightsService.getRules,
  };
}

export function useGetRulesQuery(options?: UseGetInsightsQuery) {
  const queryDefinition = getRulesQueryDefinition();

  return useQuery<GetRulesResponseData>({
    ...options,
    ...queryDefinition,
  });
}

export function getRuleDetailQueryDefinition(ruleId: string) {
  const queryKey = customInsightsKeys.detail(ruleId);

  return {
    queryKey: queryKey,
    queryFn: () => CustomInsightsService.getRule(ruleId),
  };
}

export function useGetRuleDetailQuery(
  ruleId: string,
  options?: UseQueryOptions<CompositeRule>,
) {
  const queryDefinition = getRuleDetailQueryDefinition(ruleId);

  return useQuery<CompositeRule>({
    ...options,
    ...queryDefinition,
  });
}

export function useGetAllRulePaginatedQuery(
  take: number,
  nextCursor?: string,
  options?: UseInfiniteQueryOptions<
    GetRulesResponse,
    AxiosError,
    GetRulesResponse
  >,
) {
  return useInfiniteQuery<GetRulesResponse, AxiosError, GetRulesResponse>({
    ...options,
    queryKey: customInsightsKeys.paginate(take, nextCursor),
    queryFn: ({ pageParam }) =>
      CustomInsightsService.getRulesPaginated(pageParam),
    getNextPageParam: (lastPage) => {
      if (lastPage.pagination) {
        return lastPage.pagination.nextCursor;
      }
    },
    keepPreviousData: true,
    refetchOnWindowFocus: false,
  });
}
