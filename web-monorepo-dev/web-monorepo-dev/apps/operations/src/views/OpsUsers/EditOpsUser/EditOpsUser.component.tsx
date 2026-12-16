import { DialogContent } from "@mui/material";
import React from "react";

import CustomDialog from "../../../components/common/Dialog/Dialog.component";
import { OpsUserAttributes } from "../../../core/types";
import OpsUserForm from "../OpsUserForm/OpsUserForm.component";
import useEditOpsUser from "./useEditOpsUser.hook";

type EditOpsUserProps = {
  values: OpsUserAttributes | null;
  onClose: () => void;
  onSuccess: () => void;
};

export default function EditOpsUser(props: EditOpsUserProps) {
  const { values, onClose, onSuccess = () => false } = props;
  const { isDialogOpen, setDialogStatus, form, isLoading } = useEditOpsUser(
    values as unknown as OpsUserAttributes,
    onSuccess,
  );

  const onExit = () => {
    setDialogStatus(false);
    onClose();
  };

  return (
    <CustomDialog
      open={isDialogOpen}
      maxWidth="lg"
      title="Edit User"
      onClose={onExit}
    >
      <DialogContent dividers>
        <OpsUserForm
          editingMode
          form={form}
          isLoading={isLoading}
          onClose={onExit}
        />
      </DialogContent>
    </CustomDialog>
  );
}
