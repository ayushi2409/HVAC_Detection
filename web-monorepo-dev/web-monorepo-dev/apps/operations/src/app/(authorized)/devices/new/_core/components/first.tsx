"use client";

import { SelectField, SelectItem } from "@nclarity/ui";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { FormNavigation } from "@/app/(authorized)/devices/new/_core/components/navigation";
import {
  FirstStepSliceWithoutActions,
  useAddDeviceBoundStore,
} from "@/app/(authorized)/devices/new/_core/store";
import { deviceTypesQueryKeys } from "@/app/(authorized)/devices/types/_core/queryKeys";
import { DeviceTypesService } from "@/app/(authorized)/devices/types/_core/service";
import { useGetAllCorporationsQuery } from "@/core/queries/useGetAllAccounts.queries";

const validations: z.ZodType<FirstStepSliceWithoutActions> = z.object({
  corporateId: z.string(),
  typeId: z.string(),
});

export function FirstStep() {
  const corporationsQuery = useGetAllCorporationsQuery();
  const deviceTypesQuery = useQuery({
    queryKey: deviceTypesQueryKeys.listAll,
    queryFn: DeviceTypesService.getDeviceTypes,
  });
  const { corporateId, typeId } = useAddDeviceBoundStore((store) => ({
    corporateId: store.corporateId,
    typeId: store.typeId,
  }));

  const form = useForm<FirstStepSliceWithoutActions>({
    resolver: zodResolver(validations),
    defaultValues: {
      corporateId,
      typeId,
    },
  });
  const { setStep } = useAddDeviceBoundStore((set) => ({
    setStep: set.setFirsStep,
  }));

  const onSubmit = form.handleSubmit((data) => {
    setStep(data, "second");
  });

  return (
    <form
      noValidate
      className="flex h-full w-full flex-1 flex-col"
      onSubmit={onSubmit}
    >
      <div className="flex h-full w-full flex-1 flex-col">
        <div className="rounded-md border border-solid border-gray-100 bg-white p-4">
          <div className="grid grid-cols-5 items-center gap-4 ">
            <div className="col-span-2">
              <h4>Corporation</h4>
              <p>
                Select the corporate that will own the device. This will
                determine the permissions and access to the device.
              </p>
            </div>
            <div className="col-span-3">
              <Controller<FirstStepSliceWithoutActions>
                name="corporateId"
                control={form.control}
                render={({ field, fieldState }) => (
                  <SelectField
                    ref={field.ref}
                    required
                    name={field.name}
                    invalid={Boolean(fieldState.error)}
                    helperText={fieldState.error?.message}
                    label="Corporate"
                    value={field.value}
                    onValueChange={field.onChange}
                    onBlur={field.onBlur}
                  >
                    {corporationsQuery.data
                      ? corporationsQuery.data.map((item) => (
                          <SelectItem key={item.id} value={`${item.id}`}>
                            {item.companyName}
                          </SelectItem>
                        ))
                      : null}
                  </SelectField>
                )}
              />
            </div>
          </div>
          <div className="grid grid-cols-5 items-center gap-4">
            <div className="col-span-2">
              <h4>Device Type</h4>
              <p>
                Select the type of device that will be added. This will
                determine the configuration and capabilities of the device.
              </p>
            </div>
            <div className="col-span-3">
              <Controller<FirstStepSliceWithoutActions>
                name="typeId"
                control={form.control}
                render={({ field, fieldState }) => (
                  <SelectField
                    ref={field.ref}
                    required
                    name={field.name}
                    invalid={Boolean(fieldState.error)}
                    helperText={fieldState.error?.message}
                    label="Device Types"
                    value={field.value}
                    disabled={deviceTypesQuery.isLoading}
                    onValueChange={field.onChange}
                    onBlur={field.onBlur}
                  >
                    {deviceTypesQuery?.data
                      ? deviceTypesQuery.data.map((item) => (
                          <SelectItem key={item.id} value={item.id}>
                            {item.name}
                          </SelectItem>
                        ))
                      : null}
                  </SelectField>
                )}
              />
            </div>
          </div>
        </div>
      </div>
      <div className="flex flex-grow-0 items-center space-x-2 border-x-0 border-b-0 border-t-2 border-solid border-gray-200 py-4">
        <FormNavigation />
      </div>
    </form>
  );
}
