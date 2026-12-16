import { toast } from "@nclarity/ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { HTTPError } from "ky";
import { useRef } from "react";

import { DeviceService } from "@/app/(authorized)/devices/_core/services/client";
import { unmarkDeviceToDelete } from "@/app/(authorized)/devices/_core/store/pulsesDelete";
import { deviceQueryKeys } from "../queries/useGetAllDevices";

export default function useDeleteDevice() {
  const toastId = useRef<string | number>("");
  const queryClient = useQueryClient();

  const deleteDeviceMutation = useMutation({
    mutationFn: DeviceService.deleteDevice,
    mutationKey: ["device-delete"],
    onMutate: () => {
      toastId.current = toast.loading(
        "Deleting pulse and associated equipment",
      );
    },
    onSuccess: () => {
      toast.success("Device deleted successfully", {
        id: toastId.current,
      });

      queryClient.invalidateQueries(deviceQueryKeys.listAll());

      unmarkDeviceToDelete();
    },
    onError: async (error: HTTPError) => {
      const errorMessage = await error.response.json();

      if (errorMessage.message === "DeviceEntity - Device has equipment") {
        toast.error(
          "Cannot delete this device. It is currently assigned to a piece of equipment. Please unassign the Pulse or delete the associated equipment first.",
          {
            id: toastId.current,
          },
        );
      } else if (
        errorMessage.message === "DeviceEntity - Device has attached devices"
      ) {
        toast.error(
          "Cannot delete this device, it has attached devices. Please remove the attached devices first.",
          {
            id: toastId.current,
          },
        );
      } else {
        toast.error("Unable to delete device, please try again", {
          id: toastId.current,
        });
      }
    },
    retry: false,
  });

  return {
    deleteDeviceMutation,
  };
}
