import { toast } from "@nclarity/ui";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { HTTPError } from "ky";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import queryClient from "../../../../../config/queryClient.config";
import { useGetAllCorporationsQuery } from "../../../../../core/queries/useGetAllAccounts.queries";
import { deviceQueryKeys } from "../queries/useGetAllDevices";
import { DeviceService } from "../services/client";

export const deviceValidationSchema = z.object({
  deviceId: z
    .string()
    .regex(
      /(P[0-9]{5}$)|(T[0-9]{5}$)/g,
      "Device ID must start with P or T with 5 numbers",
    ),
  typeId: z.string(),
  corporateId: z.number({ coerce: true }),
});

export type DeviceFormAttributes = z.TypeOf<typeof deviceValidationSchema>;

export function useAddDevice() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const accountsQuery = useGetAllCorporationsQuery(true);

  const toastId = useRef<string | number>("");

  const form = useForm<DeviceFormAttributes>({
    resolver: zodResolver(deviceValidationSchema),
    defaultValues: {
      deviceId: "",
      typeId: "",
      corporateId: "" as unknown as number,
    },
  });

  const addDeviceMutation = useMutation({
    mutationFn: DeviceService.createOne,
    mutationKey: ["device-create"],
    onMutate: () => {
      toastId.current = toast.loading("Creating device");
    },
    onSuccess: () => {
      toast.success("Device successfully created", {
        id: toastId.current,
      });
      setIsDialogOpen(false);
      form.reset();

      queryClient.invalidateQueries({
        queryKey: deviceQueryKeys.listAll(),
      });
    },
    onError: (error: HTTPError) => {
      error.response
        .json()
        .then((data: { status: boolean; message: string }) => {
          if (data.message.includes("Device already exists")) {
            form.setError("deviceId", {
              message: "Device ID already exists",
              type: z.ZodIssueCode.custom,
            });
            toast.dismiss(toastId.current);
          } else {
            toast.error("Unable to create device, please try again", {
              id: toastId.current,
            });
          }
        });
    },
    retry: false,
  });

  const handleSubmit = form.handleSubmit((values) => {
    const account = accountsQuery.data?.find(
      (accountDatum) => accountDatum.id === values.corporateId,
    );

    if (account) {
      addDeviceMutation.mutate({
        ...values,
        deviceId: values.deviceId.trim(),
      });
    }
  });

  return {
    isDialogOpen,
    setDialogStatus: (nextValue: boolean) => {
      setIsDialogOpen(nextValue);

      if (!nextValue) {
        form.reset();
      }
    },
    form,
    isLoading: addDeviceMutation.isLoading,
    handleSubmit,
  };
}
