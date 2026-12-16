import { SsrDeviceService } from "@/app/(private)/devices/_core/service.ssr";
import { ChangeDeviceSelector } from "@/app/(private)/equipment/[equipmentId]/edit/_core/components/changeDevice";
import { SsrEquipmentService } from "@/app/(private)/equipment/_core/service.ssr";

export default async function EquipmentEditChangeDeviceFormPage(props: {
  params: {
    equipmentId: string;
  };
}) {
  const { params } = props;
  const equipment = await SsrEquipmentService.getEquipmentById(
    params.equipmentId,
  );
  const devices = await SsrDeviceService.getAllForCurrentCorporate(
    "Unassigned",
  );

  return (
    <div className="overflow-hidden rounded-md border border-solid border-gray-200 bg-white text-black/[87%] shadow-md transition-shadow">
      <div className="flex items-center p-4">
        <h2 className="text-brand-500 m-0 text-2xl font-normal leading-5">
          Assigned Device
        </h2>
      </div>
      <div className="p-4 last:pb-6">
        <ChangeDeviceSelector equipment={equipment} devices={devices} />
      </div>
    </div>
  );
}
