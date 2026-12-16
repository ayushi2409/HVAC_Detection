import { ChartBarIcon } from "@heroicons/react/24/outline";
import { Hydrate, dehydrate } from "@tanstack/react-query";
import { HTTPError } from "ky";
import { notFound } from "next/navigation";

import { DeviceHeader } from "@/app/(authorized)/devices/[deviceId]/_core/components/DeviceHeader";
import { TelemetryContentPanel } from "@/app/(authorized)/devices/[deviceId]/_core/components/TelemetryContentPanel";
import { TelemetryControls } from "@/app/(authorized)/devices/[deviceId]/_core/components/TelemetryControls";
import { TelemetrySidebar } from "@/app/(authorized)/devices/[deviceId]/_core/components/TelemetrySidebar";
import { TelemetryMeasureFilter } from "@/app/(authorized)/devices/[deviceId]/_core/utils/filterTelemetryMeasures";
import { deviceQueryKeys } from "@/app/(authorized)/devices/_core/queries/useGetAllDevices";
import { SsrDeviceService } from "@/app/(authorized)/devices/_core/services/server";
import { SsrChartsService } from "@/app/(authorized)/devices/explorer/_core/service.ssr";
import getQueryClient from "@/app/getQueryClient";

export async function DeviceDetails({ deviceId }: { deviceId: string }) {
  const queryClient = getQueryClient();

  try {
    const device = await SsrDeviceService.getDeviceByDeviceFriendlyId({
      deviceFriendlyId: deviceId,
    });

    queryClient.setQueryData(deviceQueryKeys.detail(deviceId), device);

    const dehydratedState = dehydrate(queryClient);
    const response = await SsrChartsService.getMeasurements({ sorted: true });
    const measures = TelemetryMeasureFilter.filterAndExpand(
      response.data ?? [],
    );

    return (
      <Hydrate state={dehydratedState}>
        <DeviceHeader device={device!} />
        <section className="space-y-6 border-t border-gray-200 pt-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0">
              <h2 className="m-0 flex items-center gap-2 text-lg font-semibold text-gray-900">
                <ChartBarIcon aria-hidden className="h-5 w-5 text-gray-500" />
                Telemetry History
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                View and compare sensor and control signals over time
              </p>
            </div>
            <TelemetryControls />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[320px_1fr]">
            <TelemetrySidebar telemetryMeasures={measures} />
            <TelemetryContentPanel
              deviceId={device!.deviceId}
              telemetryMeasures={measures}
            />
          </div>
        </section>
      </Hydrate>
    );
  } catch (error) {
    if (error instanceof HTTPError && error.response.status === 404) {
      notFound();
    }
    throw error;
  }
}
