import { toast } from "@nclarity/ui";
import {
  UseMutationOptions,
  UseQueryOptions,
  useMutation,
  useQuery,
} from "@tanstack/react-query";
import { AxiosError } from "axios";
import { useRef } from "react";

import EquipmentService, {
  GetTagsByAccountResponse,
  Tag,
  TagCategory,
} from "@/app/(private)/equipment/_core/service.client";
import { tagsKeys } from "@/core/factories/queryKeys.factory";
import { ApiErrorResponse, ApiResponse } from "../types";

export type CreateTagPayload<T extends TagCategory> = {
  category: T;
  description: string;
  equipmentIds: Array<string>;
};

export type GetTagsByCategoryResponseData = {
  [key in TagCategory]: Array<Tag>;
};

function tagsSelector(response: GetTagsByAccountResponse) {
  const tagsByCategory: GetTagsByCategoryResponseData = {
    Accessories: [],
    AreaServed: [],
    Location: [],
  };

  response.data.forEach((tag) => {
    switch (tag.category) {
      case TagCategory.Accessories:
        tagsByCategory.Accessories.push(tag);
        break;

      case TagCategory.AreaServed:
        tagsByCategory.AreaServed.push(tag);
        break;

      case TagCategory.Location:
        tagsByCategory.Location.push(tag);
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

export function getTagsByAccountQueryDefinition() {
  const queryKey = tagsKeys.list;

  return {
    queryKey,
    queryFn: () => EquipmentService.getTagsByAccount(),
    select: tagsSelector,
  };
}

export function useGetTagsByAccountQuery(
  optionsParam?: UseQueryOptions<
    GetTagsByAccountResponse,
    AxiosError,
    ApiResponse<GetTagsByCategoryResponseData>
  >,
) {
  const queryDefinition = getTagsByAccountQueryDefinition();

  return useQuery<
    GetTagsByAccountResponse,
    AxiosError,
    ApiResponse<GetTagsByCategoryResponseData>
  >({
    ...optionsParam,
    ...queryDefinition,
  });
}

export function useCreateTagsMutation<T extends TagCategory>(
  optionsParam?: UseMutationOptions<Tag, ApiErrorResponse, CreateTagPayload<T>>,
) {
  const toastId = useRef<string | number>("");

  const mutation = useMutation({
    mutationKey: ["createTag"],
    mutationFn: EquipmentService.createTag<T>,
    onSuccess: () => {
      toastId.current = toast.success("Tag created successfully");
    },
    onError: () => {
      toastId.current = toast.error("Failed to create tag");
    },
    ...optionsParam,
  });

  return mutation;
}

export function useDeleteTagsMutation() {
  const toastId = useRef<string | number>("");

  const mutation = useMutation({
    mutationKey: ["deleteTag"],
    mutationFn: (params: { tagId: string; equipmentId: string }) =>
      EquipmentService.deleteTag(params.tagId, params.equipmentId),
    onSuccess: () => {
      toastId.current = toast.success("Tag deleted successfully");
    },
    onError: () => {
      toastId.current = toast.error("Failed to delete tag");
    },
  });

  return mutation;
}

export function useGetTagsByEquipmentQuery(
  equipmentId: string,
  optionsParam?: UseQueryOptions<Tag[], ApiErrorResponse, Tag[]>,
) {
  const query = useQuery({
    queryKey: tagsKeys.equipment(equipmentId),
    queryFn: () => EquipmentService.getAllTagsByEquipmentId({ equipmentId }),
    ...optionsParam,
  });

  return query;
}

export function useUnassignTagsMutation(
  optionsParam?: UseMutationOptions<
    Tag,
    ApiErrorResponse,
    { tagId: string; equipmentId: string }
  >,
) {
  const toastId = useRef<string | number>("");

  const mutation = useMutation({
    mutationKey: ["unassignTag"],
    mutationFn: (params: { tagId: string; equipmentId: string }) =>
      EquipmentService.unassignTag(params.tagId, params.equipmentId),
    onSuccess: () => {
      toastId.current = toast.success("Tag unassigned successfully");
    },
    onError: () => {
      toastId.current = toast.error("Failed to unassign tag");
    },
    ...optionsParam,
  });

  return mutation;
}
