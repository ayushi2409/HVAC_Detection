"use client";

import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@nclarity/ui";
import { PlusIcon } from "@heroicons/react/24/solid";
import { useRouter } from "next/navigation";
import { Fragment } from "react";
import { FormProvider } from "react-hook-form";

import { useAddDevice } from "../hooks/useAddDevice";
import DeviceForm from "./form";

export function AddDevice() {
  const { isDialogOpen, setDialogStatus, form, isLoading, handleSubmit } =
    useAddDevice();
  const router = useRouter();

  return (
    <Fragment>
      <Button onClick={() => router.push("/devices/new")}>
        <PlusIcon className="h-6 w-6" />
        Add Device
      </Button>
      <Dialog open={isDialogOpen} onOpenChange={() => setDialogStatus(false)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="my-1">Add Device</DialogTitle>
          </DialogHeader>
          <DialogDescription>
            <FormProvider {...form}>
              <form noValidate autoComplete="off" onSubmit={handleSubmit}>
                <DeviceForm
                  isLoading={isLoading}
                  onClose={() => setDialogStatus(false)}
                />
              </form>
            </FormProvider>
          </DialogDescription>
        </DialogContent>
      </Dialog>
    </Fragment>
  );
}
