import { Appear, IconButton, TextField, toast } from "@nclarity/ui";
import { CheckCircleIcon, XCircleIcon } from "@heroicons/react/24/solid";
import { DeviceInitialConfig } from "@nclarityai/contracts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams } from "next/navigation";

import { devicesConfigQueryKeys } from "@/app/(authorized)/devices/config/_core/queryKeys";
import { DevicesConfigService } from "@/app/(authorized)/devices/config/_core/service.client";

export type DeviceConfigFieldProps = {
  value: string | number;
  path: string;
  setShouldEdit: (value: boolean) => void;
};

export function DeviceConfigTextField(props: DeviceConfigFieldProps) {
  const { value, path, setShouldEdit } = props;
  const { deviceConfigId } = useParams<{ deviceConfigId: string }>();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (updateValue: number) =>
      DevicesConfigService.updateDeviceConfigRecord(deviceConfigId, {
        [path]: updateValue,
      }),
    onSuccess: () => {
      setShouldEdit(false);
    },
    onMutate: async (updateValue: number) => {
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

  return (
    <Appear open>
      <form
        noValidate
        className="flex w-full items-center justify-between gap-x-2"
        onSubmit={(event) => {
          event.preventDefault();
          const formData = new FormData(event.target as HTMLFormElement);

          const value = formData.get("updateValue");

          mutation.mutate(Number(value));
        }}
      >
        <TextField defaultValue={value} name="updateValue" fieldSize="small" />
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
