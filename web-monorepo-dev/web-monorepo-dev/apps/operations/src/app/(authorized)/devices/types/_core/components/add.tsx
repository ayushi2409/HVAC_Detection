/* eslint-disable react/jsx-max-depth */
"use client";

import {
  Appear,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  TextField,
  Textarea,
} from "@nclarity/ui";
import { PlusIcon } from "@heroicons/react/24/solid";
import { Controller } from "react-hook-form";

import { useAddDeviceType } from "@/app/(authorized)/devices/types/_core/hooks/useAddDeviceType";

export function AddDeviceType() {
  const { form, onSubmit, isOpen, setIsOpen } = useAddDeviceType();

  return (
    <div>
      <Button variant="filled" color="default" onClick={() => setIsOpen(true)}>
        <PlusIcon className="h-6 w-6" />
        Create
      </Button>
      <Dialog modal open={isOpen} onOpenChange={setIsOpen}>
        <Appear open={isOpen}>
          <DialogContent className="flex w-full flex-col">
            <form noValidate onSubmit={onSubmit}>
              <DialogHeader className="flex justify-between">
                <DialogTitle className="m-0 text-xl">
                  Add Device Type
                </DialogTitle>
              </DialogHeader>
              <DialogDescription className="max-h-[600px] overflow-y-auto">
                <div className="-m-6 px-4 py-4">
                  <Controller
                    name="name"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <TextField
                        ref={field.ref}
                        isRequired
                        label="Name"
                        invalid={Boolean(fieldState.error)}
                        helperText={fieldState.error?.message}
                        value={field.value}
                        onBlur={field.onBlur}
                        onChange={field.onChange}
                      />
                    )}
                  />
                  <Controller
                    name="iotCentralTemplateId"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <TextField
                        ref={field.ref}
                        isRequired
                        label="IoT Central Template ID"
                        invalid={Boolean(fieldState.error)}
                        helperText={fieldState.error?.message}
                        value={field.value}
                        onBlur={field.onBlur}
                        onChange={field.onChange}
                      />
                    )}
                  />
                  <Controller
                    name="description"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <Textarea
                        ref={field.ref}
                        label="Description"
                        cols={50}
                        invalid={Boolean(fieldState.error)}
                        helperText={fieldState.error?.message}
                        value={field.value}
                        onBlur={field.onBlur}
                        onChange={field.onChange}
                      />
                    )}
                  />
                </div>
              </DialogDescription>
              <DialogFooter className="flex justify-center border-x-0 border-b-0 border-t border-solid border-gray-100 py-4 sm:justify-center">
                <Button
                  variant="outlined"
                  onClick={() => {
                    setIsOpen(false);
                    form.reset();
                  }}
                >
                  Cancel
                </Button>
                <Button color="default" type="submit">
                  Submit
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Appear>
      </Dialog>
    </div>
  );
}
