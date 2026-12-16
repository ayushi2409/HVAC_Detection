import { toast } from "@nclarity/ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRef } from "react";

import { DeviceService } from "@/app/(authorized)/devices/_core/services/client";
import { useBulkSelectStore } from "@/app/(authorized)/devices/_core/store/bulkSelect";
import { deviceQueryKeys } from "../queries/useGetAllDevices";

export default function useBulkMoveDevices() {
  const toastId = useRef<string | number>("");
  const queryClient = useQueryClient();
  const gridApi = useBulkSelectStore((s) => s.gridApi);

  const confirmMoveMutation = useMutation({
    mutationFn: DeviceService.bulkMove,
    mutationKey: ["device-bulk-move-confirm"],
    onMutate: () => {
      toastId.current = toast.loading("Allocating devices to corporation");
    },
    onSuccess: () => {
      toast.success("Devices allocated successfully", {
        id: toastId.current,
      });

      queryClient.invalidateQueries(deviceQueryKeys.listAll());
      gridApi?.deselectAll();
      gridApi?.refreshServerSide({ purge: true });
    },
    onError: () => {
      toast.error("Unable to allocate devices, please try again", {
        id: toastId.current,
      });
    },
    retry: false,
  });

  return {
    confirmMove: (pulseIds: string[], corporateId: number) =>
      confirmMoveMutation.mutateAsync({
        corporateId,
        deviceIds: pulseIds,
        dryRun: false,
      }),
    isConfirmLoading: confirmMoveMutation.isLoading,
  };
}
