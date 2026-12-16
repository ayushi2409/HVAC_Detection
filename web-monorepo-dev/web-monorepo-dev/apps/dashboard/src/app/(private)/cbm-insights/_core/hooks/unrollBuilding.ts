import { toast } from "@nclarity/ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { CBMQueryKeys } from "@/app/(private)/cbm-insights/_core/queryKeys";
import { CBMService } from "../services/client";

export function useUnenrollBuilding() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: CBMService.unenrollBuilding,
    mutationKey: ["unenrollBuilding"],
    onSuccess: () => {
      toast.success("Building unenrolled successfully");
    },
    onError: () => {
      toast.error("The building could not be unenrolled");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: CBMQueryKeys.buildingList });
    },
  });

  return { mutation };
}
