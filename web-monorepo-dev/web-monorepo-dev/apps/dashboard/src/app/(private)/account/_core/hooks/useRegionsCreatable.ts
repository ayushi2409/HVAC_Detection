import { Region } from "@nclarityai/contracts";
import { useMutation } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { useRef } from "react";
import { useFormContext } from "react-hook-form";

import useAuthenticationContext from "@/core/contexts/Authentication/useAuthenticationContext";
import { useFeedbackMessagesContext } from "@/core/contexts/FeedbackMessages/useFeedbackMessageContext";
import { useGetRegionsQuery } from "@/core/queries/regions.queries";
import { RegionsService } from "@/core/services/regions.service";
import { UserCreationFormValues } from "../types";

export function useRegionsCreatable() {
  const regionsQuery = useGetRegionsQuery();
  const { setFeedbackMessagesState } = useFeedbackMessagesContext();
  const deleteRegionMutation = useMutation<Region, AxiosError, string>({
    mutationFn: (regionId) => RegionsService.deleteRegion(regionId),
    mutationKey: ["deleteRegion"],
    onError: (error) => {
      if (error.response?.data.message.includes("delete region with")) {
        setFeedbackMessagesState({
          message: "Region is in use and cannot be deleted",
          open: true,
          variant: "error",
        });

        return;
      }

      setFeedbackMessagesState({
        message: "Unable to delete region, please try again later",
        open: true,
        variant: "error",
      });
    },
    retry: false,
  });
  const createRegionMutation = useMutation<Region[], AxiosError, string>({
    mutationFn: (regionName) => RegionsService.createRegion(regionName),
    mutationKey: ["createRegion"],
  });
  const { user } = useAuthenticationContext();
  const { getValues } = useFormContext<UserCreationFormValues>();
  const optimisticCreatedRegion = useRef<Region>();

  const createRegion = (
    name: string,
    onChangeFn: (value: string[]) => void,
  ) => {
    optimisticCreatedRegion.current = {
      id: "new",
      name: name,
      corporateId: user.data?.accountId ?? -1,
      updatedAt: new Date(),
      createdAt: new Date(),
    };

    createRegionMutation.mutateAsync(name).then(([region]) => {
      regionsQuery.refetch().then(() => {
        if (optimisticCreatedRegion.current) {
          optimisticCreatedRegion.current = undefined;
        }

        const regions = getValues("regions");
        // Filter out "new" if it exists (though it shouldn't be in the form value yet if we handle it right)
        // Actually, if we optimistically added it, it might be there.
        const regionsWithoutNew = regions.filter((id) => id !== "new");
        const newRegions = regionsWithoutNew.concat([region.id]);

        onChangeFn(newRegions);
      });
    });

    // Optimistic update
    onChangeFn(getValues("regions").concat(["new"]));
  };

  const deleteRegion = (
    regionId: string,
    onChangeFn: (value: string[]) => void,
  ) => {
    if (user.data?.role === "SuperAdmin" && regionId !== "new") {
      deleteRegionMutation.mutateAsync(regionId).then(() => {
        onChangeFn(getValues("regions").filter((id) => id !== regionId));
        regionsQuery.refetch();
      });
    } else {
      onChangeFn(getValues("regions").filter((id) => id !== regionId));
    }
  };

  return {
    optimisticCreatedRegion,
    createRegion,
    deleteRegion,
    isUpdating:
      deleteRegionMutation.isLoading || createRegionMutation.isLoading,
  };
}
