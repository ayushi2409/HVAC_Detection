import { Fragment } from "react";

import { DeviceDetails } from "@/app/(authorized)/devices/[deviceId]/_core/components/DeviceDetails";
import { RawDataModalRoute } from "@/app/(authorized)/devices/[deviceId]/_core/components/raw-data/raw-data-modal-route";

export default async function RawDataPage(props: {
  params: Promise<{ deviceId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { deviceId } = await props.params;
  const searchParams = await props.searchParams;

  return (
    <Fragment>
      <DeviceDetails deviceId={deviceId} />
      <RawDataModalRoute
        deviceId={deviceId}
        searchParams={searchParams}
        closeHref={`/devices/${deviceId}`}
      />
    </Fragment>
  );
}
