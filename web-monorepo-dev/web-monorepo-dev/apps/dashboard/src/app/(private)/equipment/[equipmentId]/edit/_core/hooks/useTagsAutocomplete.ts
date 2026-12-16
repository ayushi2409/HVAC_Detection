"use client";

import {
  createFilterOptions,
  type AutocompleteChangeDetails,
  type AutocompleteChangeReason,
  type FilterOptionsState,
} from "@mui/material";
import { useQueryClient } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { useState } from "react";

import {
  Tag,
  TagCategory,
} from "@/app/(private)/equipment/_core/service.client";
import { tagsKeys } from "@/core/factories/queryKeys.factory";
import {
  useCreateTagsMutation,
  useGetTagsByAccountQuery,
  useGetTagsByEquipmentQuery,
  useUnassignTagsMutation,
} from "@/core/queries/tags.queries";

export type TagOption = Tag & { label: string; isSelected?: boolean };

const filter = createFilterOptions<TagOption>();

export function useTagsAutocompleteHook(category: TagCategory) {
  const queryClient = useQueryClient();
  const createTagsMutation = useCreateTagsMutation();
  const unassignTagMutation = useUnassignTagsMutation();
  const [options, setOptions] = useState<TagOption[]>([]);
  const [value, setValue] = useState<TagOption[]>([]);
  const { equipmentId } = useParams<{ equipmentId: string }>();

  const tagsByEquipmentQuery = useGetTagsByEquipmentQuery(equipmentId, {
    onSuccess: (data) => {
      const tagData = data.filter((tag) => {
        if (tag.category === category) {
          return {
            ...tag,
            label: tag.description,
            isSelected: false,
          };
        }
      }); // Dynamically accessing based on category

      setValue(
        tagData.map((item) => ({
          ...item,
          category,
          value: item.id,
          label: item.description,
          isSelected: false,
        })),
      );
    },
  });

  const tagsByAccountQuery = useGetTagsByAccountQuery({
    enabled: tagsByEquipmentQuery.isSuccess,
    onSuccess: (data) => {
      const tagData = data?.data[category];

      setOptions(
        // Filter out the tags that are already selected on value
        tagData
          .filter(
            (item) =>
              !tagsByEquipmentQuery.data?.find((tag) => tag.id === item.id),
          )
          .map((item) => ({
            ...item,
            category,
            value: item.id,
            label: item.description,
            isSelected: false,
          })),
      );
    },
  });

  const getOptionLabel = (option: string | Tag) => {
    // Value selected with enter, right from the input
    if (typeof option === "string") {
      return option;
    }
    // Add "xxx" option created dynamically
    if (option.description) {
      return option.description;
    }

    // Regular option
    return option.description;
  };

  const onChange = (
    event: React.SyntheticEvent,
    newValue: (string | Tag)[],
    reason: AutocompleteChangeReason,
    details?: AutocompleteChangeDetails<Tag>,
  ) => {
    if (reason === "removeOption" && details) {
      const tagIdToRemove = details.option.id;

      unassignTagMutation.mutate(
        {
          tagId: tagIdToRemove,
          equipmentId: equipmentId as string,
        },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({
              queryKey: tagsKeys.equipment(equipmentId),
            });
          },
        },
      );

      return;
    }

    const last = newValue.pop();

    if (last) {
      createTagsMutation.mutate(
        {
          category,
          description: typeof last === "string" ? last : last.description || "",
          equipmentIds: [equipmentId as string],
        },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({
              queryKey: tagsKeys.equipment(equipmentId),
            });
          },
        },
      );
    }
  };

  const filterOptions = (
    items: TagOption[],
    params: FilterOptionsState<TagOption>,
  ) => {
    let filtered = filter(items, params);

    const { inputValue } = params;

    const isExisting = items.some((item) => inputValue === item.description);

    if (inputValue !== "" && !isExisting) {
      filtered.push({
        ...items[0],
        id: `${Math.random() * 2000}`,
        description: inputValue,
        label: `Add ${inputValue}`,
        isSelected: false,
      });
    }

    if (isExisting) {
      filtered = filtered.filter((item) => !item.isSelected);
    }

    return filtered;
  };

  return {
    createTagsMutation,
    filterOptions,
    getOptionLabel,
    isLoading: createTagsMutation.isLoading || tagsByEquipmentQuery.isLoading,
    onChange,
    options,
    tagsByAccountQuery,
    tagsQuery: tagsByEquipmentQuery,
    value,
  };
}
