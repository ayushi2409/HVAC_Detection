import {
  Appear,
  IconButton,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  toast,
} from "@nclarity/ui";
import { CheckCircleIcon, XCircleIcon } from "@heroicons/react/24/solid";
import { DeviceInitialConfig } from "@nclarityai/contracts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { useMemo } from "react";

import { useDeviceTemplatesQuery } from "@/app/(authorized)/devices/config/_core/queries/useGetDeviceTemplates";
import { devicesConfigQueryKeys } from "@/app/(authorized)/devices/config/_core/queryKeys";
import { DevicesConfigService } from "@/app/(authorized)/devices/config/_core/service.client";

export type DeviceConfigFieldProps = {
  value: string | number;
  path: string;
  setShouldEdit: (value: boolean) => void;
};

export function DeviceTemplateField(props: DeviceConfigFieldProps) {
  const { value, path, setShouldEdit } = props;
  const { deviceConfigId } = useParams<{ deviceConfigId: string }>();
  const queryClient = useQueryClient();
  const deviceTemplates = useDeviceTemplatesQuery({
    initialData: [
      {
        id: "1",
        createdAt: new Date(),
        updatedAt: new Date(),
        iotCentralTemplateId: value as string,
        name: "U800",
        description: "U800 unitary equipment",
        capabilities: {},
      },
    ],
  });

  const deviceTemplateOptions = useMemo(() => {
    return deviceTemplates.data?.map((template) => ({
      value: template.iotCentralTemplateId,
      label: template.name,
    }));
  }, [deviceTemplates.data]);

  const mutation = useMutation({
    mutationFn: (updateValue: string) =>
      DevicesConfigService.updateDeviceConfigRecord(deviceConfigId, {
        [path]: updateValue,
      }),
    onSuccess: () => {
      setShouldEdit(false);
    },
    onMutate: async (updateValue: string) => {
      await queryClient.cancelQueries(
        devicesConfigQueryKeys.deviceConfigDetail(deviceConfigId),
      );

      const deviceConfig = queryClient.getQueryData<DeviceInitialConfig>(
        devicesConfigQueryKeys.deviceConfigDetail(deviceConfigId),
      );

      queryClient.setQueryData(
        devicesConfigQueryKeys.deviceConfigDetail(deviceConfigId),
        {
          ...deviceConfig,
          [path]: updateValue,
        },
      );

      return {
        deviceConfig,
      };
    },
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: devicesConfigQueryKeys.deviceConfigDetail(deviceConfigId),
      });
    },
    onError: () => {
      toast.error("Failed to update device config");
    },
  });

  if (typeof value !== "string") {
    console.error("Invalid value type provided to DeviceTemplateField", value);

    return null;
  }

  if (!deviceTemplateOptions) {
    return null;
  }

  return (
    <Appear open>
      <form
        noValidate
        className="flex w-full items-center justify-between gap-x-2"
        onSubmit={(event) => {
          event.preventDefault();
          const formData = new FormData(event.target as HTMLFormElement);

          const value = formData.get("updateValue") as string;

          mutation.mutate(value);
        }}
      >
        <Select defaultValue={value} name="updateValue">
          <SelectTrigger className="w-[250px]">
            <SelectValue placeholder={deviceTemplateOptions[0].label} />
          </SelectTrigger>
          <SelectContent defaultValue={value}>
            {deviceTemplateOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex gap-x-2">
          <IconButton
            type="button"
            variant="outlined"
            aria-label="Cancel editing"
            onClick={() => setShouldEdit(false)}
          >
            <XCircleIcon className="h-6 w-6" />
          </IconButton>
          <IconButton
            type="submit"
            variant="outlined"
            aria-label={`Edit ${path}`}
          >
            <CheckCircleIcon className="h-6 w-6" />
          </IconButton>
        </div>
      </form>
    </Appear>
  );
}
