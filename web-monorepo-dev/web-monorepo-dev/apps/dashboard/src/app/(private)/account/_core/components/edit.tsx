import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@nclarity/ui";
import { useEffect } from "react";
import { FormProvider } from "react-hook-form";

import { useEditUserHook } from "@/app/(private)/account/_core/hooks/useEditUser";
import { GetAllUsersResponseData } from "@/core/services/users.service";
import { UserForm } from "./form";

type EditUserProps = {
  onClose: () => void;
  onSuccess: () => void;
  values: GetAllUsersResponseData;
};

export function EditUser(props: EditUserProps) {
  const { values, onClose, onSuccess = () => false } = props;
  const { isDialogOpen, setDialogStatus, form, isLoading, onSubmit } =
    useEditUserHook(values, onSuccess);

  const onExit = () => {
    setDialogStatus(false);
    onClose();
  };

  useEffect(() => {
    return () => {
      form.reset();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Dialog open={isDialogOpen} onOpenChange={onExit}>
      <DialogContent className="w-[600px]">
        <DialogHeader>
          <DialogTitle>Edit User</DialogTitle>
        </DialogHeader>
        <DialogDescription>
          <FormProvider {...form}>
            <UserForm editingMode isLoading={isLoading} onClose={onExit} />
          </FormProvider>
        </DialogDescription>
        <DialogFooter className="flex w-full items-center justify-center border-t border-gray-200 bg-gray-100 px-6 py-4">
          <div className="flex w-full items-center justify-center gap-8">
            <Button disabled={isLoading} onClick={onSubmit}>
              Save
            </Button>
            <Button variant="outlined" disabled={isLoading} onClick={onExit}>
              Close
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
