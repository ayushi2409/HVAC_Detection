"use client";

import { DevicesListServerSide } from "./listServerSide";
import { InitialDevicesData } from "./mapDeviceRow";

export function DevicesList({
  initialData,
}: {
  initialData: InitialDevicesData;
}) {
  return <DevicesListServerSide initialData={initialData} />;
}
