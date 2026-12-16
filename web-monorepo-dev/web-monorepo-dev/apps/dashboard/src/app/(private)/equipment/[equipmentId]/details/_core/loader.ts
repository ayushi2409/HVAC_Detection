import { getEquipmentProfileQueryDefinition } from "@/app/(private)/equipment/_core/queryDefinitions";
import queryClient from "@/config/queryClient";
import { LoaderFunction } from "@/core/types";

// TODO: migrate to server side prefetching with react query
export function dataForEquipmentDetailPageLoader(): LoaderFunction {
  return async ({ params }) => {
    const pulseConfigQuery = getEquipmentProfileQueryDefinition(
      params.pulseId as string,
    );

    const pulseConfigQueryData = queryClient.getQueryData(
      pulseConfigQuery.queryKey,
    );

    if (pulseConfigQueryData) {
      return {
        pulseConfigQueryData: Promise.resolve(pulseConfigQueryData),
      };
    }

    const response = await queryClient.fetchQuery(pulseConfigQuery);

    return {
      pulseConfigQueryData: response,
    };
  };
}
