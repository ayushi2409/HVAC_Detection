import { Hydrate, dehydrate } from "@tanstack/react-query";
import { Metadata } from "next";

import { buildingsQueryKeys } from "@/app/(private)/buildings/_core/queryKeys";
import SsrBuildingsService from "@/app/(private)/buildings/_core/service.ssr";
import DispatcherFeature from "@/app/(private)/dispatcher/_core/components";
import getQueryClient from "@/app/getQueryClient";

export const metadata: Metadata = {
  title: "Dispatcher Dashboard - nClarity",
  description:
    "Dashboard to check out at a glance the status of all the equipment you have assigned.",
};

export default async function DispatcherPage() {
  const queryClient = getQueryClient();

  const buildings = await SsrBuildingsService.getAllBuildings();

  queryClient.prefetchQuery({
    queryKey: buildingsQueryKeys.list,
    queryFn: () => Promise.resolve(buildings),
  });

  const dehydratedState = dehydrate(queryClient);

  return (
    <Hydrate state={dehydratedState}>
      <DispatcherFeature />
    </Hydrate>
  );
}
