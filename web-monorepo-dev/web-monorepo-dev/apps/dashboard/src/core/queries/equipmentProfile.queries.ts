import {
  AlertConfigurationPoints,
  xEquipmentProfiles,
} from "@nclarityai/contracts";
import { UseQueryOptions, useQuery } from "@tanstack/react-query";

import { getEquipmentProfileQueryDefinition } from "@/app/(private)/equipment/_core/queryDefinitions";
import EquipmentService, {
  CTRange,
  GetTagsByPulseResponse,
  TagCategory,
} from "@/app/(private)/equipment/_core/service.client";
import { pulsesKeys } from "../factories/queryKeys.factory";
import { EquipmentTagsByCategoryResponseData } from "../types";

export const ALLOWED_INSIGHT_PARAMETERS: AlertConfigurationPoints[] = [
  AlertConfigurationPoints.amps,
  AlertConfigurationPoints.llpc,
  AlertConfigurationPoints.spc,
  AlertConfigurationPoints.tsc,
  AlertConfigurationPoints.tsh,
];

export default function useGetEquipmentProfileQuery(
  equipmentId: string,
  // Pending: When the nClarity contracts package is fixed, we should remove this type and use it from the package instead.
  options?: UseQueryOptions<
    xEquipmentProfiles.EquipmentProfile & {
      ctRange: keyof typeof CTRange;
      serialNumber: string;
    }
  >,
) {
  const queryDefinition = getEquipmentProfileQueryDefinition(equipmentId);

  const pulseConfigQuery = useQuery<
    xEquipmentProfiles.EquipmentProfile & {
      ctRange: keyof typeof CTRange;
      serialNumber: string;
    }
  >({
    ...queryDefinition,
    ...options,
  });

  return pulseConfigQuery;
}

function tagsSelector(response: GetTagsByPulseResponse) {
  const tagsByCategory: EquipmentTagsByCategoryResponseData = {
    Accessories: [],
    AreaServed: [],
    Location: [],
  };

  response.data.forEach((equipmentTag) => {
    switch (equipmentTag.category) {
      case TagCategory.Accessories:
        tagsByCategory.Accessories.push(equipmentTag);
        break;

      case TagCategory.AreaServed:
        tagsByCategory.AreaServed.push(equipmentTag);
        break;

      case TagCategory.Location:
        tagsByCategory.Location.push(equipmentTag);
        break;

      default:
        throw new TypeError("Category sent is not a valid category");
    }
  });

  const newResponse = {
    ...response,
    data: tagsByCategory,
  };

  return newResponse;
}

export function getTagsByEquipmentQueryDefinition(equipmentId: string) {
  const queryKey = pulsesKeys.tags(equipmentId);

  return {
    queryKey,
    queryFn: () =>
      EquipmentService.getAllTagsByEquipmentId({
        equipmentId,
      }),
    select: tagsSelector,
  };
}
