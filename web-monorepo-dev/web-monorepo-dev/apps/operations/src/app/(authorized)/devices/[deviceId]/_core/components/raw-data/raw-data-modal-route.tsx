import { HTTPError } from "ky";
import { notFound } from "next/navigation";

import { SsrDeviceService } from "@/app/(authorized)/devices/_core/services/server";
import { parseRawDataSearchParams } from "../../utils/rawDataSearchParams";
import { RawDataModal } from "./raw-data-modal";

export type RawDataModalRouteProps = {
  deviceId: string;
  searchParams: Record<string, string | string[] | undefined>;
  closeHref: string | null;
};

export async function RawDataModalRoute({
  deviceId,
  searchParams,
  closeHref,
}: RawDataModalRouteProps) {
  const { to } = parseRawDataSearchParams(searchParams);

  try {
    const device = await SsrDeviceService.getDeviceByDeviceFriendlyId({
      deviceFriendlyId: deviceId,
    });

    return (
      <RawDataModal
        deviceId={device!.deviceId}
        deviceTypeName={device!.type?.name ?? ""}
        gatewayId={device!.gatewayId ?? null}
        initialTo={to}
        closeHref={closeHref}
      />
    );
  } catch (error) {
    if (error instanceof HTTPError && error.response.status === 404) {
      notFound();
    }
    throw error;
  }
}
