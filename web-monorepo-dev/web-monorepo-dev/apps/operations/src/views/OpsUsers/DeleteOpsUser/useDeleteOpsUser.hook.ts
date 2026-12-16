import { toast } from "@nclarity/ui";
import { useMutation } from "@tanstack/react-query";
import { useRef, useState } from "react";

import OpsUsersService from "../../../core/services/opsUsers.service";

type UseDeleteOpsUserOptions = {
  onSuccess: () => void;
};

export default function useDeleteOpsUsers(options: UseDeleteOpsUserOptions) {
  const [showConfirm, setShowConfirm] = useState(true);
  const toastId = useRef<string | number>("");

  const opsUserDeleteMutation = useMutation(OpsUsersService.deleteOpsUser, {
    mutationKey: ["ops-user-delete"],
    onMutate: () => {
      toastId.current = toast.loading("Deleting Operations user");
    },
    onSuccess: () => {
      toast.success("Operations user deleted successfully", {
        id: toastId.current,
      });
      options.onSuccess();
      setShowConfirm(false);
    },
    onError: () => {
      toast.error("Unable to delete operations user, please try again", {
        id: toastId.current,
      });
    },
    retry: false,
  });

  return { ...opsUserDeleteMutation, showConfirm, setShowConfirm };
}
