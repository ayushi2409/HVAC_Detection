"use client";

import {
  MultiSelectField,
  SelectField,
  SelectItem,
  SwitchField,
  TextField,
} from "@nclarity/ui";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { HTTPError } from "ky";
import { Fragment } from "react";
import {
  Controller,
  FormProvider,
  useForm,
  useFormContext,
} from "react-hook-form";
import { z } from "zod";

import { useGetDevicesByCorporateIdQuery } from "@/app/(authorized)/devices/_core/queries/useGetAllDevices";
import { DeviceService } from "@/app/(authorized)/devices/_core/services/client";
import { FormNavigation } from "@/app/(authorized)/devices/new/_core/components/navigation";
import {
  SecondStepSliceWithoutActions,
  useAddDeviceBoundStore,
} from "@/app/(authorized)/devices/new/_core/store";
import { deviceTypesQueryKeys } from "@/app/(authorized)/devices/types/_core/queryKeys";
import { DeviceTypesService } from "@/app/(authorized)/devices/types/_core/service";

const validations: z.ZodType<SecondStepSliceWithoutActions> = z
  .object({
    needsGateway: z.boolean(),
    isGateway: z.boolean(),
    devices: z.array(z.string()).optional(),
    deviceId: z
      .string()
      .min(1, "Device ID must be at least 1 character long")
      .regex(
        /(P[0-9]{5}$|T[0-9]{5}$|GW[0-9]{5}$|AO[0-9]{5}$)/g,
        "Device ID must be in the format PXXXXX, TXXXXX, GWXXXXX, or AOXXXXX",
      )
      .refine((item) => !item.includes(" "), {
        message: "Device ID cannot contain spaces",
        path: ["deviceId"],
      })
      .transform((value) => value.trim()),
    gatewayId: z.string().optional(),
    gatewayInternalId: z.string().optional(),
  })
  .superRefine(async (data, ctx) => {
    if (data.deviceId) {
      try {
        const device = await DeviceService.getDeviceByDeviceFriendlyId({
          deviceFriendlyId: data.deviceId,
        });

        if (device) {
          ctx.addIssue({
            code: "custom",
            message: "Device ID already exists",
            path: ["deviceId"],
          });
        }
      } catch (error) {
        if ((error as HTTPError).response.status !== 404) {
          console.error("Error validating device", error);
        }
      }
    }

    if (!data.gatewayId && data.needsGateway) {
      ctx.addIssue({
        code: "custom",
        message: "Gateway ID is required",
        path: ["gatewayId"],
      });

      if (!data.gatewayInternalId) {
        ctx.addIssue({
          code: "custom",
          message: "Gateway Internal ID is required",
          path: ["gatewayInternalId"],
        });
      }
    }

    if (data.needsGateway && data.gatewayId && data.gatewayInternalId) {
      const validationResult = await DeviceService.validateGwInternalId({
        gatewayId: data.gatewayId,
        gatewayInternalId: data.gatewayInternalId,
      });

      if (validationResult.result) {
        ctx.addIssue({
          code: "custom",
          message: "Gateway Internal ID already exists",
          path: ["gatewayInternalId"],
        });
      }
    }
  });

export function SecondStep() {
  const { setStep, typeId, deviceId, isGateway, devices, needsGateway } =
    useAddDeviceBoundStore((store) => ({
      setStep: store.setSecondStep,
      typeId: store.typeId,
      deviceId: store.deviceId,
      isGateway: store.isGateway,
      devices: store.devices,
      needsGateway: store.needsGateway,
    }));
  const deviceTypesQuery = useQuery({
    queryKey: deviceTypesQueryKeys.listAll,
    queryFn: DeviceTypesService.getDeviceTypes,
  });
  const type = deviceTypesQuery.data?.find((item) => item.id === typeId);

  const form = useForm<SecondStepSliceWithoutActions>({
    resolver: zodResolver(
      validations,
      {
        async: true,
      },
      {
        mode: "async",
      },
    ),
    defaultValues: {
      isGateway: type?.capabilities?.isController ?? isGateway,
      needsGateway: type?.capabilities?.isVirtual ?? needsGateway,
      devices,
      deviceId,
      gatewayId: "",
    },
  });
  const onSubmit = form.handleSubmit((data) => {
    setStep(data, "third");
  });

  return (
    <form noValidate className="flex flex-1 flex-col" onSubmit={onSubmit}>
      <FormProvider {...form}>
        <div className="flex h-full w-full flex-1 flex-col">
          <div className="rounded-md border border-solid border-gray-100 bg-white p-4">
            <MainForm />
            <AttachDevicesForm />
            <AttachToGatewayForm />
          </div>
        </div>
        <div className="flex flex-grow-0 items-center space-x-2 border-x-0 border-b-0 border-t-2 border-solid border-gray-200 py-4">
          <FormNavigation previousStep="first" />
        </div>
      </FormProvider>
    </form>
  );
}

function MainForm() {
  const deviceTypesQuery = useQuery({
    queryKey: deviceTypesQueryKeys.listAll,
    queryFn: DeviceTypesService.getDeviceTypes,
  });

  return (
    <div className="grid grid-cols-5 items-center gap-4 ">
      <div className="col-span-2">
        <h4>Device ID</h4>
        <p>
          Write the device ID. This is a unique identifier for the device. And
          needs to comply with following formats:
        </p>
        <ul>
          <li>
            <b>PXXXXX</b> or <b>TXXXXX</b> for pulses
          </li>
          <li>
            <b>GWXXXXX</b> for Gateway devices
          </li>
          <li>
            <b>AOXXXXX</b> for AAON devices
          </li>
        </ul>
      </div>
      <div className="col-span-3">
        <Controller<SecondStepSliceWithoutActions>
          name="deviceId"
          render={({ field, fieldState }) => (
            <TextField
              ref={field.ref}
              required
              name={field.name}
              invalid={Boolean(fieldState.error)}
              helperText={fieldState.error?.message}
              value={field.value as string}
              disabled={deviceTypesQuery.isLoading}
              placeholder="eg: PXXXXX or TXXXXX or GWXXXXX or AOXXXXX"
              onChange={field.onChange}
              onBlur={field.onBlur}
            />
          )}
        />
      </div>
    </div>
  );
}

function AttachDevicesForm() {
  const { corporateId, typeId } = useAddDeviceBoundStore((state) => ({
    corporateId: state.corporateId,
    typeId: state.typeId,
  }));
  const deviceTypesQuery = useQuery({
    queryKey: deviceTypesQueryKeys.listAll,
    queryFn: DeviceTypesService.getDeviceTypes,
  });
  const devicesQuery = useGetDevicesByCorporateIdQuery(
    parseInt(corporateId, 10),
    {
      typeId:
        deviceTypesQuery.data?.find((item) => item.capabilities.isVirtual)
          ?.id ?? "",
      isGateway: "0",
      gatewayId: "0",
    },
  );
  const { watch } = useFormContext();
  const selectedDeviceType = deviceTypesQuery.data?.find(
    (item) => item.id === typeId,
  );
  const canBeUsedAsGateway =
    selectedDeviceType?.capabilities?.isController ?? false;
  const isGoingToBeUsedAsGateway = Boolean(watch("isGateway"));
  const canAttachDevices = isGoingToBeUsedAsGateway && canBeUsedAsGateway;

  return (
    <Fragment>
      {canBeUsedAsGateway ? (
        <div className="grid grid-cols-5 items-end gap-4">
          <div className="col-span-2">
            <h4>Functionality</h4>
            <p>Is this device going to be used as gateway?</p>
          </div>
          <div className="col-span-3">
            <Controller<SecondStepSliceWithoutActions>
              name="isGateway"
              render={({ field, fieldState }) => (
                <SwitchField
                  ref={field.ref}
                  required
                  name={field.name}
                  invalid={Boolean(fieldState.error)}
                  helperText={fieldState.error?.message}
                  checked={Boolean(field.value)}
                  onCheckedChange={field.onChange}
                  onBlur={field.onBlur}
                />
              )}
            />
          </div>
        </div>
      ) : null}
      {canAttachDevices ? (
        <div className="grid grid-cols-5 items-center gap-4">
          <div className="col-span-2">
            <h4>Attach Devices</h4>
            <p>
              You can attach devices to this gateway now or later. If you attach
              devices in this step, the Gateway Internal ID will be assigned
              automatically to each device.
            </p>
          </div>
          <div className="col-span-3">
            <Controller<SecondStepSliceWithoutActions>
              name="devices"
              render={({ field, fieldState }) => (
                <MultiSelectField
                  ref={field.ref}
                  name={field.name}
                  invalid={Boolean(fieldState.error)}
                  helperText={fieldState.error?.message}
                  label="Devices"
                  value={field.value as string[]}
                  noOptionsElement={
                    <div className="">
                      {devicesQuery.isLoading ? (
                        "Loading devices..."
                      ) : (
                        <div className="w-full text-black/75">
                          No devices found that can be attached
                        </div>
                      )}
                    </div>
                  }
                  options={
                    devicesQuery.data?.map((item) => ({
                      label: item.deviceId,
                      value: item.id,
                    })) ?? []
                  }
                  onValueChange={field.onChange}
                  onBlur={field.onBlur}
                />
              )}
            />
          </div>
        </div>
      ) : null}
    </Fragment>
  );
}

function AttachToGatewayForm() {
  const { corporateId, typeId } = useAddDeviceBoundStore((state) => ({
    corporateId: state.corporateId,
    typeId: state.typeId,
  }));
  const deviceTypesQuery = useQuery({
    queryKey: deviceTypesQueryKeys.listAll,
    queryFn: DeviceTypesService.getDeviceTypes,
  });
  const devicesQuery = useGetDevicesByCorporateIdQuery(
    parseInt(corporateId, 10),
    {
      typeId:
        deviceTypesQuery.data?.find((item) => item.capabilities.isController)
          ?.id ?? "",
      isGateway: "1",
    },
  );
  const selectedDeviceType = deviceTypesQuery.data?.find(
    (item) => item.id === typeId,
  );
  const needsToBeAttached =
    selectedDeviceType?.capabilities?.isVirtual ?? false;

  if (!needsToBeAttached) {
    return null;
  }

  return (
    <Fragment>
      <div className="grid grid-cols-5 items-end gap-4">
        <div className="col-span-2">
          <h4>Gateway</h4>
          <p>Select the Gateway that this device will be attached to</p>
        </div>
        <div className="col-span-3">
          <Controller<SecondStepSliceWithoutActions>
            name="gatewayId"
            render={({ field, fieldState }) => (
              <SelectField
                ref={field.ref}
                required
                name={field.name}
                invalid={Boolean(fieldState.error)}
                helperText={fieldState.error?.message}
                label="Devices"
                value={field.value as string}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
              >
                {devicesQuery.data?.map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {item.deviceId}
                  </SelectItem>
                ))}
              </SelectField>
            )}
          />
        </div>
      </div>
      <div className="grid grid-cols-5 items-end gap-4">
        <div className="col-span-2">
          <h4>Gateway Internal ID</h4>
          <p>
            Write the identifier that the gateway uses to identify this device.
            Remember this ID is internal to the gateway and is not the same as
            the device ID. Also, this ID should be unique for the gateway. It
            usually is in the format of <b>15001</b>, <b>15002</b>, etc.
          </p>
        </div>
        <div className="col-span-3">
          <Controller<SecondStepSliceWithoutActions>
            name="gatewayInternalId"
            render={({ field, fieldState }) => (
              <TextField
                ref={field.ref}
                required
                placeholder="eg: 15001"
                name={field.name}
                invalid={Boolean(fieldState.error)}
                helperText={fieldState.error?.message}
                value={field.value as string}
                onChange={field.onChange}
                onBlur={field.onBlur}
              />
            )}
          />
        </div>
      </div>
    </Fragment>
  );
}
