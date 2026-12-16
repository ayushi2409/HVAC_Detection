import React from "react";

import DeleteModal from "../../../components/modal/DeleteModal/DeleteModal.component";
import { OpsUserAttributes } from "../../../core/types";
import useDeleteOpsUsers from "./useDeleteOpsUser.hook";

type DeleteOpsUsersProps = {
  values: OpsUserAttributes | null;
  onSuccess: () => void;
  onCancel: () => void;
};

export default function DeleteOpsUser(props: DeleteOpsUsersProps) {
  const { values, onSuccess, onCancel: onCancelProp } = props;
  const deleteUser = useDeleteOpsUsers({
    onSuccess,
  });

  const onCancel = () => {
    onCancelProp();
    deleteUser.setShowConfirm(false);
  };

  return (
    <DeleteModal
      title="Delete User"
      message="Are you sure you want to delete this user?"
      okLabel="Yes"
      cancelLabel="No"
      proceed={() => deleteUser.mutate(values?.id as number)}
      cancel={onCancel}
      dismiss={onCancel}
      show={deleteUser.showConfirm}
    />
  );
}
