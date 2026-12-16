import { Hydrate, dehydrate } from "@tanstack/react-query";

import { DevicesListTable } from "@/app/(private)/devices/_core/components/table";
import { SsrDeviceService } from "@/app/(private)/devices/_core/service.ssr";
import getQueryClient from "@/app/getQueryClient";
import { deviceKeys } from "@/core/factories/queryKeys.factory";

export const metadata = {
  title: "Pulses - nClarity",
  description: "List all the pulses associated to your account.",
};

export default async function DevicesPage() {
  const queryClient = getQueryClient();

  const devices = await SsrDeviceService.getAllForCurrentCorporate();
  const queryKey = deviceKeys.list();

  queryClient.prefetchQuery({
    queryKey,
    initialData: devices,
    queryFn: () => Promise.resolve(devices),
  });

  const dehydratedState = dehydrate(queryClient);

  return (
    <Hydrate state={dehydratedState}>
      <h1 className="m-0 text-5xl font-bold">Pulses</h1>
      <DevicesListTable devices={devices} />
    </Hydrate>
  );
}
