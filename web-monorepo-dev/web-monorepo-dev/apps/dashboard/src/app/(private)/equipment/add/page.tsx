import SsrCustomersService from "@/app/(private)/customers/_core/service.ssr";
import { EquipmentAddFeature } from "@/app/(private)/equipment/add/_core/components";

export default async function EquipmentAddPage() {
  const customers = await SsrCustomersService.getAllCustomers();

  return (
    <div className="grid h-full place-items-center text-base">
      <div className="max-w-2xl rounded-md bg-white px-6 py-6 text-center shadow-md">
        <h1 className="text-primary text-brand text-xl">Add equipment</h1>
        <p className="my-12 text-lg">
          Before an equipment can be added, we need to know a few details.
        </p>
        <div className="mt-8">
          <EquipmentAddFeature customers={customers} />
        </div>
      </div>
    </div>
  );
}
