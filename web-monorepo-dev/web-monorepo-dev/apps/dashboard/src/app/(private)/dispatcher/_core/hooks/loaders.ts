import { GetAllBuildingsResponseData } from "@/app/(private)/buildings/_core/client";
import queryClient from "@/config/queryClient";
import {
  buildingsQueryDefinition,
  getBuildingsConditionQueryDefinition,
} from "@/core/queries/buildings.queries";

export function dataForDispatcherPageLoader() {
  return async () => {
    const buildingsQuery = buildingsQueryDefinition();
    const buildingsConditionQueryDef = getBuildingsConditionQueryDefinition();

    const buildingData = queryClient.getQueryData<GetAllBuildingsResponseData>(
      buildingsQuery.queryKey ?? [],
    );
    const buildingsConditionData = queryClient.getQueryData(
      buildingsConditionQueryDef.queryKey ?? [],
    );

    if (buildingData && buildingsConditionData) {
      return {
        buildings: buildingData,
        buildingsCondition: buildingsConditionData,
      };
    }

    const buildingsQueryResponse = await queryClient.fetchQuery(buildingsQuery);
    const buildingsConditionQueryResponse = await queryClient.fetchQuery(
      buildingsConditionQueryDef,
    );

    return {
      buildings: buildingsQueryResponse,
      buildingsCondition: buildingsConditionQueryResponse,
    };
  };
}
