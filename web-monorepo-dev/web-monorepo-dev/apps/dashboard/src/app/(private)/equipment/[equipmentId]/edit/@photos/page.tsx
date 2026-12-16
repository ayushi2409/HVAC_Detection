import { EquipmentPhotos } from "@/app/(private)/equipment/[equipmentId]/edit/_core/components/equipment-photos";

export default function EquipmentEditPhotosPage() {
  return (
    <div className="overflow-hidden rounded-md border border-solid border-gray-200 bg-white text-black/[87%] shadow-md transition-shadow">
      <div className="flex items-center p-4">
        <h2 className="text-brand-500 m-0 text-2xl font-normal leading-5">
          Equipment Photos
        </h2>
      </div>
      <div className="p-4 text-center last:pb-6">
        <EquipmentPhotos />
      </div>
    </div>
  );
}
