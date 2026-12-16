"use client";

import { toast } from "@nclarity/ui";
import { useMutation } from "@tanstack/react-query";
import { useRef } from "react";

import AccountsService, {
  AccountAttributes,
} from "@/app/(authorized)/accounts/_core/service";
import DeleteModal from "@/components/modal/DeleteModal/DeleteModal.component";

type DeleteAccountProps = {
  values: AccountAttributes;
  onSuccess: () => void;
  onCancel: () => void;
};

export function DeleteAccount(props: DeleteAccountProps) {
  const { values, onSuccess, onCancel } = props;
  const toastId = useRef<string | number>("");

  const deleteMutation = useMutation(AccountsService.deleteAccount, {
    mutationKey: ["account-delete"],
    onMutate: () => {
      toastId.current = toast.loading("Deleting account and user");
    },
    onSuccess: () => {
      toast.success("Account and user deleted successfully", {
        id: toastId.current,
      });
      onSuccess();
    },
    onError: () => {
      toast.error("Unable to delete account, please try again", {
        id: toastId.current,
      });
    },
    retry: false,
  });

  return (
    <DeleteModal
      show
      title="Delete Corporate"
      okLabel="Yes"
      cancelLabel="No"
      proceed={() => deleteMutation.mutate(values.id)}
      cancel={onCancel}
      dismiss={onCancel}
      message={
        <p>
          Are you sure you want to delete this corporate? All associated{" "}
          <b>users</b>, <b>customers</b>, <b>buildings</b>, <b>equipment</b> and{" "}
          <b>Pulses</b> will also be deleted. This action <b>cannot</b> be
          undone.
        </p>
      }
    />
  );
}
