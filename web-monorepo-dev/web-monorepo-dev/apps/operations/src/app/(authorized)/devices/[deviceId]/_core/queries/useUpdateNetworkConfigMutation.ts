import { toast } from "@nclarity/ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { HTTPError } from "ky";
import { useRef } from "react";

import { DeviceService } from "../../../_core/services/client";
import type { NetworkSettingsFormValues } from "../components/NetworkSettingsForm";
import {
  networkConfigQueryKeys,
  type NetworkConfig,
} from "./useNetworkConfigQuery";

function toUpdateNetworkPayload(values: NetworkSettingsFormValues) {
  if (values.mode === "dhcp") {
    return { mode: "dhcp" as const };
  }

  return {
    mode: "static" as const,
    ip: values.ip,
    subnet: values.subnet,
    gateway: values.gateway,
    dns: values.dns,
  };
}

export function useUpdateNetworkConfigMutation(deviceId: string) {
  const toastId = useRef<string | number>("");
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (values: NetworkSettingsFormValues) =>
      DeviceService.executeAction(deviceId, {
        actionType: "updateNetwork",
        payload: toUpdateNetworkPayload(values),
      }),
    mutationKey: ["device-update-network", deviceId],
    onMutate: () => {
      toastId.current = toast.loading("Updating network settings…");
    },
    onSuccess: (result, values) => {
      if (result.status === "Failed") {
        toast.error(result.error ?? "Failed to update network settings", {
          id: toastId.current,
        });

        return;
      }

      toast.success("Network settings updated", { id: toastId.current });
      queryClient.setQueryData(
        networkConfigQueryKeys.detail(deviceId),
        (old: NetworkConfig | undefined): NetworkConfig =>
          values.mode === "static"
            ? {
                mode: "static",
                ip: values.ip,
                subnet: values.subnet,
                gateway: values.gateway,
                dns: values.dns,
              }
            : { ...old, mode: "dhcp" },
      );
    },
    onError: async (error: unknown) => {
      let message = "Unable to update network settings, please try again";

      if (error instanceof HTTPError) {
        try {
          const body = await error.response.json();

          if (typeof body?.message === "string") {
            message = body.message;
          }
        } catch {
          // Keep the fallback message if the error body isn't JSON.
        }
      }

      toast.error(message, { id: toastId.current });
    },
    retry: false,
  });
}
