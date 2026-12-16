import queryClient from "@/config/queryClient";
import { LoaderFunction } from "@/core/types";
import { getRuleDetailQueryDefinition } from "./customInsights.queries";

// TODO: migrate to server side prefetching with react query
export function getRuleDetailLoader(): LoaderFunction {
  return async ({ params }) => {
    const { ruleId } = params;

    const ruleDetailQueryDefinition = getRuleDetailQueryDefinition(
      (ruleId as string) ?? "",
    );

    const data = queryClient.getQueryData(ruleDetailQueryDefinition.queryKey);

    if (data) {
      return {
        rule: data,
      };
    }

    const response = await queryClient.fetchQuery(ruleDetailQueryDefinition);

    return {
      rule: response,
    };
  };
}
