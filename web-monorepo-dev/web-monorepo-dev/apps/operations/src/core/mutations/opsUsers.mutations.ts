import { toast } from "@nclarity/ui";
import { useMutation } from "@tanstack/react-query";
import { useRef } from "react";

import OpsUsersService from "../services/opsUsers.service";

export default function useOpsUserResetPassword() {
  const toastId = useRef<string | number>("");

  const resetPasswordMutation = useMutation({
    mutationFn: OpsUsersService.resetPassword,
    mutationKey: ["ops-user-reset-password"],
    onMutate: () => {
      toastId.current = toast.loading("Resetting password");
    },
    onSuccess: () => {
      toast.success("Email sent with new password and instructions", {
        id: toastId.current,
      });
    },
    onError: () => {
      toast.error("Unable to reset user's password, please try again", {
        id: toastId.current,
      });
    },
    retry: false,
  });

  return resetPasswordMutation;
}
