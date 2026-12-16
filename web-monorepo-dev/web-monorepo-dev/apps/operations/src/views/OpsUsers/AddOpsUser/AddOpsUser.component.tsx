import React from "react";

import Button from "../../../components/common/Button";
import CustomDialog from "../../../components/common/Dialog/Dialog.component";
import OpsUserForm from "../OpsUserForm/OpsUserForm.component";
import useStyles from "./AddOpsUser.styles";
import useAddOpsUser from "./useAddOpsUser.hook";

type AddOpsUserProps = {
  onSuccess: () => void;
};

export default function AddOpsUser(props: AddOpsUserProps) {
  const { onSuccess } = props;
  const { isDialogOpen, setDialogStatus, form, isLoading } =
    useAddOpsUser(onSuccess);
  const classes = useStyles();

  return (
    <div className={classes.root}>
      <Button
        size="large"
        classes={{ root: classes.button }}
        onClick={() => setDialogStatus(true)}
      >
        Add User
      </Button>
      <CustomDialog
        open={isDialogOpen}
        title="Add User"
        maxWidth="lg"
        onClose={() => setDialogStatus(false)}
      >
        <OpsUserForm
          form={form}
          isLoading={isLoading}
          onClose={() => setDialogStatus(false)}
        />
      </CustomDialog>
    </div>
  );
}
