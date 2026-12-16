import {
  useGetAllRulePaginatedQuery,
  useGetRulesQuery,
} from "./customInsights.queries";

export function useInsightsFeature() {
  const customInsightsQuery = useGetRulesQuery();
  const customInsightsQueryPaginated = useGetAllRulePaginatedQuery(12);

  return {
    customInsightsQueryPaginated,
    rulesQuery: customInsightsQuery,
  };
}
