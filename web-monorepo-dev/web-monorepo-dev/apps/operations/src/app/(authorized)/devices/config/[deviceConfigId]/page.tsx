import { Hydrate, dehydrate } from "@tanstack/react-query";
import { HTTPError } from "ky";

import { DeviceSpecific } from "@/app/(authorized)/devices/config/_core/components/deviceSpecific";
import { EquipmentProfileSpecificConfig } from "@/app/(authorized)/devices/config/_core/components/equipmentProfile";
import { ItemDetails } from "@/app/(authorized)/devices/config/_core/components/itemDetails";
import { devicesConfigQueryKeys } from "@/app/(authorized)/devices/config/_core/queryKeys";
import { SsrDeviceConfigService } from "@/app/(authorized)/devices/config/_core/service.ssr";
import getQueryClient from "@/app/getQueryClient";

export default async function DeviceConfigDetailPage(props: {
  params: { deviceConfigId: string };
}) {
  const { deviceConfigId } = props.params;
  const queryClient = getQueryClient();

  try {
    const record = await SsrDeviceConfigService.getDeviceConfigRecord(
      deviceConfigId,
    );

    queryClient.prefetchQuery({
      queryKey: devicesConfigQueryKeys.deviceConfigDetail(deviceConfigId),
      initialData: record,
      queryFn: () => Promise.resolve(record),
    });

    const dehydratedState = dehydrate(queryClient);

    return (
      <Hydrate state={dehydratedState}>
        <h1 className="my-0">Config for {record.deviceId}</h1>
        <ItemDetails item={record} />
        <p className="my-8">Manage the parameters for this device.</p>
        <DeviceSpecific />
        <EquipmentProfileSpecificConfig />
      </Hydrate>
    );
  } catch (error) {
    if (error instanceof HTTPError) {
      const isNotFound = error.response.status === 404;

      if (isNotFound) {
        return <div>Device config not found</div>;
      }
    }

    throw error;
  }
}
