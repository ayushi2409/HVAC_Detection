"use server";

import { LabeledSectionNext } from "@nclarity/ui";

import { SsrRefrigerantsService } from "@/core/services/refrigerants.ssr";
import { ThermostatsSchedule } from "../ThermostatsSchedule";
import { ScheduleForm } from "../schedule/schedule";
import { ChillerEquipmentForm } from "./chillerEquipmentForm";
import { ChillerSystemForm } from "./chillerSystemForm";

export async function ChillerEquipmentInfo({
  buildingId,
}: {
  buildingId: string;
}) {
  const refrigerantList = await SsrRefrigerantsService.getRefrigerantList();

  return (
    <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-2">
      <div className="overflow-hidden rounded-md border border-solid border-gray-200 bg-white text-black/[87%] shadow-md transition-shadow">
        <div className="flex items-center p-4">
          <h2 className="text-brand-500 m-0 text-2xl font-normal leading-5">
            Equipment Information
          </h2>
        </div>
        <div className="p-4 last:pb-6">
          <LabeledSectionNext className="grid gap-2" label="General">
            <ChillerEquipmentForm />
          </LabeledSectionNext>
        </div>
      </div>
      <div className="space-y-4">
        <ChillerSystemForm refrigerantList={refrigerantList} />
        <ScheduleForm />
        <ThermostatsSchedule buildingId={buildingId} />
      </div>
    </div>
  );
}
