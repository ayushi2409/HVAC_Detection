import { Button, ClipboardTextField, Spinner } from "@nclarity/ui";
import { CheckCircleIcon } from "@heroicons/react/24/outline";
import {
  UseMutationResult,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Fragment } from "react";

import {
  deviceQueryKeys,
  useGetDevicesByCorporateIdQuery,
} from "@/app/(authorized)/devices/_core/queries/useGetAllDevices";
import {
  CreateDeviceVariables,
  DeviceService,
} from "@/app/(authorized)/devices/_core/services/client";
import { FormNavigation } from "@/app/(authorized)/devices/new/_core/components/navigation";
import { useAddDeviceBoundStore } from "@/app/(authorized)/devices/new/_core/store";

export function GatewaySetupStep() {
  const queryClient = useQueryClient();
  const { deviceId } = useAddDeviceBoundStore((store) => ({
    deviceId: store.deviceId,
  }));

  const mutation = useMutation({
    mutationFn: DeviceService.createOne,
    mutationKey: ["deviceSetupMutation"],
    onSettled: () => {
      queryClient.invalidateQueries(deviceQueryKeys.listAll());
    },
  });

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex h-full w-full flex-1 flex-col">
        <div className="min-h-96 rounded-md border border-solid border-gray-100 bg-white px-4 py-8 transition-all duration-200 ease-in-out">
          {
            {
              loading: <IsLoading />,
              error: <FailedStep cta={mutation.mutate} />,
              success: (
                <SuccessStep
                  deviceId={deviceId}
                  mutation={
                    mutation as UseMutationResult<
                      Awaited<ReturnType<typeof DeviceService.createOne>>
                    >
                  }
                />
              ),
              idle: <IdleMutation cta={mutation.mutate} />,
            }[mutation.status]
          }
        </div>
      </div>
      <div className="flex flex-grow-0 items-center space-x-2 border-x-0 border-b-0 border-t-2 border-solid border-gray-200 py-4">
        <FormNavigation isLastStep previousStep="second" />
      </div>
    </div>
  );
}

function IdleMutation(props: {
  cta: (variables: CreateDeviceVariables) => void;
}) {
  const { cta } = props;
  const { form } = useAddDeviceBoundStore((store) => ({
    form: {
      deviceId: store.deviceId,
      devices: store.devices,
      isGateway: store.isGateway,
      corporateId: parseInt(store.corporateId, 10),
      typeId: store.typeId,
      gatewayId: store.gatewayId,
      gatewayInternalId: store.gatewayInternalId,
    },
  }));

  const devicesQuery = useGetDevicesByCorporateIdQuery(form.corporateId, {
    isGateway: "-1",
  });
  const gateway = devicesQuery.data?.find(
    (device) => device.id === form.gatewayId,
  );
  const devices = devicesQuery.data?.filter((device) =>
    form.devices?.includes(device.id),
  );

  return (
    <div className="grid place-content-center place-items-center gap-8">
      <p className="m-0 max-w-lg text-center">
        You&apos;re about to create a new device. This action will create a new
        device in our database and will create the device in the IoT Central
        Application so it can start sending data
      </p>
      <p className="m-0 max-w-lg text-center">
        Please review the information below and click on the button to create
        the device
      </p>
      <dl className="m-0 grid max-w-lg place-content-center gap-1">
        <div className="grid grid-cols-2 items-center gap-2">
          <dt className="font-bold">Device ID</dt>
          <dd>{form.deviceId}</dd>
        </div>
        <div className="grid grid-cols-2 items-center gap-2">
          <dt className="font-bold">Is Gateway</dt>
          <dd>{form.isGateway ? "Yes" : "No"}</dd>
        </div>
        {form.devices?.length ? (
          <div className="grid grid-cols-2 items-center gap-2">
            <dt className="font-bold">Attached Devices</dt>{" "}
            <dd>
              {devices
                ?.map((item, index) => `${item.deviceId}_1500${index + 1}`)
                .join(", ")}
            </dd>
          </div>
        ) : null}
        {form.gatewayId ? (
          <div className="grid grid-cols-2 items-center gap-2">
            <dt className="font-bold">Gateway</dt>
            <dd>{gateway?.deviceId}</dd>
          </div>
        ) : null}
        {form.gatewayInternalId ? (
          <div className="grid grid-cols-2 items-center gap-2">
            <dt className="font-bold">Gateway Internal ID</dt>
            <dd>{form.gatewayInternalId}</dd>
          </div>
        ) : null}
      </dl>
      <Button
        type="button"
        onClick={() =>
          cta({
            ...form,
            meta: {
              gatewayInternalId: form.gatewayInternalId,
            },
          })
        }
      >
        Create device
      </Button>
    </div>
  );
}

function IsLoading() {
  return (
    <div className="grid place-content-center place-items-center gap-10">
      <p>
        Please, don&apos;t close this page until the device is fully configured.
        We&apos;re setting up the device for you.
      </p>
      <Spinner />
    </div>
  );
}

function FailedStep(props: {
  cta: (variables: CreateDeviceVariables) => void;
}) {
  const { cta } = props;
  const { form } = useAddDeviceBoundStore((store) => ({
    form: {
      deviceId: store.deviceId,
      devices: store.devices,
      isGateway: store.isGateway,
      corporateId: parseInt(store.corporateId, 10),
      typeId: store.typeId,
    },
    resetAll: store.resetAll,
  }));

  return (
    <div className="grid place-content-center place-items-center gap-6">
      <p>We were unable to configure the device. Please try again later.</p>
      <Button type="button" onClick={() => cta(form)}>
        Retry
      </Button>
    </div>
  );
}

function SuccessStep(props: {
  deviceId: string;
  mutation: UseMutationResult<
    Awaited<ReturnType<typeof DeviceService.createOne>>
  >;
}) {
  const { deviceId, mutation } = props;
  const router = useRouter();
  const { resetAll } = useAddDeviceBoundStore((store) => ({
    resetAll: store.resetAll,
  }));
  const onDoneClicked = () => {
    router.push("/devices");
    resetAll();
  };

  if (mutation.data?.iotcDevice) {
    return (
      <Fragment>
        <p className="mb-8">
          The device <strong>{deviceId}</strong> has been successfully
          configured. These are the details you will need to provide to the
          field tech:
        </p>
        {mutation.data ? (
          <dl className="grid place-content-center gap-6">
            <div className="grid grid-cols-7 items-center gap-2 sm:max-w-sm md:max-w-screen-md lg:max-w-screen-lg">
              <dt className="col-span-1 font-bold">Device ID</dt>
              <dd className="col-span-6">
                <ClipboardTextField
                  margin="dense"
                  value={mutation.data.deviceId}
                />
              </dd>
            </div>
            <div className="grid grid-cols-7 items-center gap-2 sm:max-w-sm md:max-w-screen-md lg:max-w-screen-lg">
              <dt className="col-span-1 font-bold">Scope ID</dt>
              <dd className="col-span-6">
                <ClipboardTextField
                  margin="dense"
                  value={mutation.data.iotcDevice?.credentials.idScope}
                />
              </dd>
            </div>
            <div className="grid grid-cols-7 items-center gap-2 sm:max-w-sm md:max-w-screen-md lg:max-w-screen-lg">
              <dt className="col-span-1 font-bold">Primary Key</dt>
              <dd className="col-span-6">
                <ClipboardTextField
                  margin="dense"
                  value={
                    mutation.data.iotcDevice?.credentials.symmetricKey
                      .primaryKey
                  }
                />
              </dd>
            </div>
          </dl>
        ) : null}
        <div className="text-center">
          <Button type="button" onClick={onDoneClicked}>
            Done
          </Button>
        </div>
      </Fragment>
    );
  }

  return (
    <div className="text-center">
      <CheckCircleIcon className="mx-auto h-16 w-16 text-green-800" />
      <p className="mb-8 text-center">
        The device <strong>{deviceId}</strong> has been successfully configured.
        It is now ready to send data.
      </p>
      <div>
        <Button type="button" onClick={onDoneClicked}>
          Done
        </Button>
      </div>
    </div>
  );
}
