import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@nclarity/ui";
import { useEffect } from "react";
import { FormProvider } from "react-hook-form";

import { useAddUserHook } from "@/app/(private)/account/_core/hooks/useAddUser";
import { UserForm } from "./form";

export function AddUser() {
  const { isDialogOpen, setDialogStatus, form, isLoading, onSubmit } =
    useAddUserHook();

  // Sync internal state with hook state if needed, or just use the hook's state control.
  // The hook seems to control the dialog status.

  useEffect(() => {
    return () => {
      form.reset();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Dialog
      open={isDialogOpen}
      onOpenChange={(open) => {
        setDialogStatus(open);
        if (!open) {
          form.reset();
        }
      }}
    >
      <DialogTrigger asChild>
        <Button size="medium" className="min-w-[250px]">
          Add User
        </Button>
      </DialogTrigger>
      <DialogContent className="w-[600px]">
        <DialogHeader>
          <DialogTitle>Add User</DialogTitle>
        </DialogHeader>
        <DialogDescription>
          <FormProvider {...form}>
            <UserForm
              isLoading={isLoading}
              onClose={() => setDialogStatus(false)}
            />
          </FormProvider>
        </DialogDescription>
        <DialogFooter className="flex w-full items-center justify-center border-t border-gray-200 bg-gray-100 px-6 py-4">
          <div className="flex w-full items-center justify-center gap-8">
            <Button disabled={isLoading} onClick={onSubmit}>
              Save
            </Button>
            <Button
              variant="outlined"
              disabled={isLoading}
              onClick={() => setDialogStatus(false)}
            >
              Close
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
