import { toast } from "@nclarity/ui";
import { zodResolver } from "@hookform/resolvers/zod";
import { DeviceType } from "@nclarityai/contracts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { deviceTypesQueryKeys } from "@/app/(authorized)/devices/types/_core/queryKeys";
import { DeviceTypesService } from "@/app/(authorized)/devices/types/_core/service";

const validations = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  iotCentralTemplateId: z
    .string()
    .min(3, "IoT Central Template ID must be at least 3 characters"),
  description: z.string().optional(),
});

type AddDeviceTypeForm = z.infer<typeof validations>;

export function useAddDeviceType() {
  const [isOpen, setIsOpen] = useState(false);
  const queryClient = useQueryClient();
  const form = useForm<AddDeviceTypeForm>({
    resolver: zodResolver(validations),
    defaultValues: {
      name: "",
      iotCentralTemplateId: "",
      description: "",
    },
  });

  const mutation = useMutation<DeviceType, Error, AddDeviceTypeForm>({
    mutationKey: ["addDeviceType"],
    mutationFn: DeviceTypesService.createDeviceType,
    onError: (error: Error) => {
      console.error(error);
      toast.error("An error occurred while creating the device type");
    },
    onSettled: () => {
      queryClient.invalidateQueries(deviceTypesQueryKeys.listAll);
    },
    onSuccess: () => {
      form.reset();
      toast.success("Device type created successfully");
      setIsOpen(false);
    },
  });

  return {
    form,
    mutation,
    onSubmit: form.handleSubmit((data) => {
      mutation.mutate(data);
    }),
    isOpen,
    setIsOpen,
  };
}
