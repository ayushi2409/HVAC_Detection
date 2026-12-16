import { Hydrate, dehydrate } from "@tanstack/react-query";

import { AddDeviceType } from "@/app/(authorized)/devices/types/_core/components/add";
import { DeviceTypesList } from "@/app/(authorized)/devices/types/_core/components/list";
import { deviceTypesQueryKeys } from "@/app/(authorized)/devices/types/_core/queryKeys";
import { SsrDeviceTypesService } from "@/app/(authorized)/devices/types/_core/service.ssr";
import getQueryClient from "@/app/getQueryClient";

export default async function DeviceTypesPage() {
  const response = await SsrDeviceTypesService.getDeviceTypes();

  const queryClient = getQueryClient();

  await queryClient.prefetchQuery({
    queryKey: deviceTypesQueryKeys.listAll,
    initialData: response,
    queryFn: () => Promise.resolve(response),
  });

  const dehydratedState = dehydrate(queryClient);

  return (
    <Hydrate state={dehydratedState}>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="my-0">Device Types</h1>
          <p className="text-gray-700">
            Device types define the capabilities a device will have when it is
            created.
          </p>
        </div>
        <AddDeviceType />
      </div>
      <DeviceTypesList initialData={response} />
    </Hydrate>
  );
}
