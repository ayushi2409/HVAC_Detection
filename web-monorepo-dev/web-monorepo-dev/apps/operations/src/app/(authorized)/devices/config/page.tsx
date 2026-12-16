import { Hydrate, dehydrate } from "@tanstack/react-query";
import { Metadata } from "next";

import getQueryClient from "../../../getQueryClient";
import { DevicesConfigFilter } from "./_core/components/filter";
import { DeviceConfigList } from "./_core/components/list";
import { devicesConfigQueryKeys } from "./_core/queryKeys";
import { SsrDeviceConfigService } from "./_core/service.ssr";

export const metadata: Metadata = {
  title: "Devices Config - Operations",
  description:
    "Manage all devices config parameters. This is used when the devices first boot to parameterize itself with the required configuration.",
};

export default async function DevicesConfigPage() {
  const queryClient = getQueryClient();

  const records = await SsrDeviceConfigService.getAllDeviceConfigRecords();

  queryClient.prefetchQuery({
    queryKey: devicesConfigQueryKeys.listAll(""),
    initialData: records,
    queryFn: () => Promise.resolve(records),
  });

  const dehydratedState = dehydrate(queryClient);

  return (
    <Hydrate state={dehydratedState}>
      <div className="flex items-center justify-between">
        <h1 className="my-0">Devices Config</h1>
        <DevicesConfigFilter />
      </div>
      <p className="text-gray-700">
        Manage all devices config parameters. This is used when the devices
        first boot to parameterize itself with the required configuration.
      </p>
      <DeviceConfigList />
    </Hydrate>
  );
}
