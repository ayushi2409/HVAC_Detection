import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@nclarity/ui";
import { PlusIcon } from "@heroicons/react/24/solid";
import { Fragment } from "react";

import useAddOpsUser from "@/views/OpsUsers/AddOpsUser/useAddOpsUser.hook";
import OpsUserForm from "@/views/OpsUsers/OpsUserForm/OpsUserForm.component";

export function AddOpsUser(props: { onSuccess: () => void }) {
  const { onSuccess } = props;
  const { isDialogOpen, setDialogStatus, form, isLoading } =
    useAddOpsUser(onSuccess);

  return (
    <Fragment>
      <Button onClick={() => setDialogStatus(true)}>
        <PlusIcon className="h-6 w-6" /> Add User
      </Button>
      <Dialog open={isDialogOpen} onOpenChange={() => setDialogStatus(false)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="my-1">Add User</DialogTitle>
          </DialogHeader>
          <DialogDescription>
            <OpsUserForm
              form={form}
              isLoading={isLoading}
              onClose={() => setDialogStatus(false)}
            />
          </DialogDescription>
        </DialogContent>
      </Dialog>
    </Fragment>
  );
}
