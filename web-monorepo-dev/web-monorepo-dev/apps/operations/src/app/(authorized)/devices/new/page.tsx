import { TabsForm } from "@/app/(authorized)/devices/new/_core/components/tabs";

export default function AddDevicePage() {
  return (
    <div className="flex flex-1 flex-col">
      <section className="flex-shrink-0">
        <h2 className="m-0 text-4xl font-bold text-black/80">
          Add a new device
        </h2>
        <p className="my-4">
          Add a device to represent the equipment in the field. Devices are the
          physical representation of the equipment in the field.
        </p>
        <p className="my-4">
          Before a device can be added, we need to know a few details.
        </p>
      </section>
      <section className="flex h-full w-full flex-1 flex-col">
        <TabsForm />
      </section>
    </div>
  );
}
