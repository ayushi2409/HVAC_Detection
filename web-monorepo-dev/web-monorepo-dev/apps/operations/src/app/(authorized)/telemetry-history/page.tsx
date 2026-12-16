import { Hydrate, dehydrate } from "@tanstack/react-query";

import SsrAccountsService from "@/app/(authorized)/accounts/_core/service.ssr";
import SsrEquipmentService from "@/app/(authorized)/devices/_core/services/server";
import { TelemetryExports } from "@/app/(authorized)/telemetry-history/_core/components/TelemetryExports";
import getQueryClient from "@/app/getQueryClient";
import { TelemetryHistoryClient } from "./_core/components/TelemetryHistoryClient";
import SsrTelemetryHistoryService from "./_core/service.ssr";

export default async function TelemetryHistoryPage() {
  const queryClient = getQueryClient();

  const corporations = await SsrAccountsService.getAllCorporations();
  const equipment = await SsrEquipmentService.getAllEquipment();
  const telemetryExports =
    await SsrTelemetryHistoryService.getTelemetryExports();

  await queryClient.prefetchQuery({
    queryKey: ["corporate", "list"],
    queryFn: () => Promise.resolve(corporations),
  });

  await queryClient.prefetchQuery({
    queryKey: ["equipment", "list"],
    queryFn: () => Promise.resolve(equipment),
  });

  await queryClient.prefetchQuery({
    queryKey: ["telemetry-exports", "list"],
    queryFn: () => Promise.resolve(telemetryExports),
  });

  const dehydratedState = dehydrate(queryClient);

  return (
    <Hydrate state={dehydratedState}>
      <div className="space-y-6">
        <h1 className="mb-2 text-3xl font-bold">Telemetry History</h1>
        <p className="my-6 text-base text-gray-700">
          In this page you request the telemetry history for a specific
          equipment. You can select multiple equipment from the same corporate.
          This is an asynchronous process, so you will receive an email with the
          results when the process is finished.
        </p>
        <TelemetryHistoryClient />
        <h2 className="mb-0 text-2xl ">Exports history</h2>
        <p className="text-base">
          Here you can see the history of your requested telemetry exports. This
          only includes the exports for the last 30 days.
        </p>
        <TelemetryExports />
      </div>
    </Hydrate>
  );
}
