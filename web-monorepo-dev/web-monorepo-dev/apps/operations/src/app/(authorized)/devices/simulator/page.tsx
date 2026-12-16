import { Hydrate, dehydrate } from "@tanstack/react-query";

import SsrAccountsService from "@/app/(authorized)/accounts/_core/service.ssr";
import { equipmentQueryKeys } from "@/app/(authorized)/devices/_core/queries/useGetAllEquipment";
import SsrEquipmentService from "@/app/(authorized)/devices/_core/services/server";
import { DeviceSimulatorFeature } from "@/app/(authorized)/devices/simulator/_core/components/main";
import getQueryClient from "@/app/getQueryClient";

export default async function SimulatorPage() {
  const queryClient = getQueryClient();

  const corporations = await SsrAccountsService.getAllCorporations();
  const equipment = await SsrEquipmentService.getAllEquipment();

  await queryClient.prefetchQuery({
    queryKey: ["corporate", "list"],
    queryFn: () => Promise.resolve(corporations),
  });

  await queryClient.prefetchQuery({
    queryKey: equipmentQueryKeys.listAll(),
    queryFn: () => Promise.resolve(equipment),
  });

  const dehydratedState = dehydrate(queryClient);

  return (
    <Hydrate state={dehydratedState}>
      <h1 className="m-0 text-5xl font-bold text-black/80">
        Device Simulation
      </h1>
      <DeviceSimulatorFeature />
    </Hydrate>
  );
}
