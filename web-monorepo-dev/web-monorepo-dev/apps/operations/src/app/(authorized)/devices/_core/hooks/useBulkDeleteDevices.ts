import { toast } from "@nclarity/ui";
import { useMutation } from "@tanstack/react-query";
import { useRef } from "react";

import { DeviceService } from "../services/client";

export default function useBulkDeleteDevices() {
  const toastId = useRef<string | number>("");

  const mutation = useMutation({
    mutationFn: DeviceService.bulkDeleteDevices,
    mutationKey: ["device-bulk-delete"],
    onMutate: () => {
      toastId.current = toast.loading("Deleting devices...");
    },
    retry: false,
  });

  return { ...mutation, toastId };
}
