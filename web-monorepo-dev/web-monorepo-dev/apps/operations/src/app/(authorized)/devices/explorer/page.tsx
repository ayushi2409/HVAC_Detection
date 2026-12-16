import { ChartBarIcon } from "@heroicons/react/24/outline";
import { Hydrate, dehydrate } from "@tanstack/react-query";

// import { DevicesList } from "@/app/(authorized)/devices/explorer/_core/components/devicesList";
// import { MeasuresList } from "@/app/(authorized)/devices/explorer/_core/components/measureList";
import { equipmentExplorerQueryKeys } from "@/app/(authorized)/devices/explorer/_core/queryKeys";
// import { SsrChartsService } from "@/app/(authorized)/devices/explorer/_core/service.ssr";
// import SsrEquipmentService from "@/app/(authorized)/devices/_core/services/server";
import getQueryClient from "@/app/getQueryClient";

export default async function ChartPage() {
  const queryClient = getQueryClient();

  // const devices = await SsrEquipmentService.getAllEquipment({
  //   excludes: ["profile"],
  // });
  // const measures = await SsrChartsService.getMeasurements();

  queryClient.prefetchQuery({
    queryKey: equipmentExplorerQueryKeys.listAll,
    initialData: [],
    queryFn: () => Promise.resolve([]),
  });
  queryClient.prefetchQuery({
    queryKey: equipmentExplorerQueryKeys.listAllMeasures,
    initialData: [],
    queryFn: () => Promise.resolve([]),
  });

  const dehydratedState = dehydrate(queryClient);

  return (
    <div className="-my-2">
      <Hydrate state={dehydratedState}>
        <div className="flex items-center justify-between">
          <h1 className="my-0">Data Explorer</h1>
        </div>
        <div className="my-8 grid grid-rows-2 gap-4">
          {/*
          <div className="grid grid-cols-12 gap-4">
             <div className="col-span-3 rounded-md bg-white p-4 shadow-md">
              <h2 className="my-0 text-xl font-medium">Devices</h2>
              <DevicesList />
            </div>
            <div className="col-span-3 rounded-md bg-white p-4 shadow-md">
              <h2 className="my-0 text-xl font-medium">Measurements</h2>
              <MeasuresList />
            </div>
          </div>
          */}
          <div className="rounded-md border border-solid border-gray-100 bg-white py-4 shadow-md">
            <div className="text-center text-xl">
              <ChartBarIcon className="h-40 w-40 text-black/80" />
              <p className="my-0 text-black/80">
                This is the data explorer page.
              </p>
              <p className="my-0 text-black/80">
                Eventually, you will be able to explore data here.
              </p>
            </div>
          </div>
        </div>
      </Hydrate>
    </div>
  );
}
