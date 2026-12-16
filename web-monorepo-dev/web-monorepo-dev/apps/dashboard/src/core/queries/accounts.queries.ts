import { UseQueryOptions, useQuery } from "@tanstack/react-query";
import { AxiosError } from "axios";

import { TagCategory } from "@/app/(private)/equipment/_core/service.client";
import { accountsKeys } from "../factories/queryKeys.factory";
import AccountsService, {
  GetTagsByAccountResponse,
} from "../services/accounts.service";
import { ApiResponse, EquipmentTagsByCategoryResponseData } from "../types";

function tagsSelector(response: GetTagsByAccountResponse) {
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

export function getTagsByAccountQueryDefinition(accountId?: string) {
  const queryKey = accountsKeys.tags(accountId);

  return {
    queryKey,
    queryFn: () => AccountsService.getTagsByAccount(accountId),
    select: tagsSelector,
  };
}

export function useGetTagsByAccountQuery(
  accountId?: string,
  options?: UseQueryOptions<
    GetTagsByAccountResponse,
    AxiosError,
    ApiResponse<EquipmentTagsByCategoryResponseData>
  >,
) {
  const queryDefinition = getTagsByAccountQueryDefinition(accountId);

  return useQuery<
    GetTagsByAccountResponse,
    AxiosError,
    ApiResponse<EquipmentTagsByCategoryResponseData>
  >({
    ...options,
    ...queryDefinition,
  });
}
