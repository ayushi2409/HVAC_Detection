import { EquipmentInformationForm } from "@/app/(private)/equipment/[equipmentId]/edit/_core/components/equipment-information/component";
import { EquipmentEditFormProvider } from "@/app/(private)/equipment/[equipmentId]/edit/_core/components/formProvider";
import { InsightParametersForm } from "@/app/(private)/equipment/[equipmentId]/edit/_core/components/insightParameters";
import { SystemInformationForm } from "@/app/(private)/equipment/[equipmentId]/edit/_core/components/system-information";
import { ThermostatsSchedule } from "./ThermostatsSchedule";
import { ScheduleForm } from "./schedule/schedule";

export function PackagedProfile({ buildingId }: { buildingId: string }) {
  return (
    <EquipmentEditFormProvider>
      <div className="grid items-start gap-4 sm:grid-cols-1 md:grid-cols-2">
        <EquipmentInformationForm />
        <div className="space-y-4">
          <SystemInformationForm />
          <InsightParametersForm />
          <ScheduleForm />
          <ThermostatsSchedule buildingId={buildingId} />
        </div>
      </div>
    </EquipmentEditFormProvider>
  );
}
