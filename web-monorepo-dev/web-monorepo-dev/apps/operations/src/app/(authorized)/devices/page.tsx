"use server";

import { DeleteDevice } from "@/app/(authorized)/devices/_core/components/delete";
import { DevicesHeaderBar } from "@/app/(authorized)/devices/_core/components/devicesHeaderBar";
import { DevicesList } from "./_core/components/list";
import { mapDeviceToRow } from "./_core/components/mapDeviceRow";
import { SsrDeviceService } from "./_core/services/server";

export default async function PulsesListPage() {
  const initialResponse = await SsrDeviceService.getAllDevicesPaginated({
    startRow: 0,
    endRow: 50,
  });

  const initialData = {
    rows: initialResponse.data.map(mapDeviceToRow),
    lastRow: initialResponse.lastRow,
  };

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <DevicesHeaderBar />
      <DeleteDevice />
      <DevicesList initialData={initialData} />
    </div>
  );
}
