import { toast } from "@nclarity/ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { CBMQueryKeys } from "@/app/(private)/cbm-insights/_core/queryKeys";
import { CBMService } from "../services/client";

export function useEnrollBuilding() {
  const [isOpen, setIsOpen] = useState(false);
  const [dataSelected, setDataSelected] = useState<{
    customer: string;
    building?: string;
  }>({
    customer: "",
    building: "",
  });
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: CBMService.enrollBuilding,
    mutationKey: ["enrollBuilding"],
    onSuccess: () => {
      toast.success("Building enrolled successfully");
      setIsOpen(!isOpen);
    },
    onError: () => {
      toast.error("The building could not be enrolled");
    },
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: CBMQueryKeys.buildingList,
      });
    },
  });

  const handleClose = (value: boolean) => {
    setIsOpen(value);

    if (value) {
      setDataSelected({ customer: "", building: "" });
    }
  };

  return {
    mutation,
    isOpen,
    setIsOpen: handleClose,
    dataSelected,
    setDataSelected,
  };
}
