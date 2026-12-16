"use client";

import { LabeledSectionNext } from "@nclarity/ui";
import { useFormContext } from "react-hook-form";

import { EquipmentProfileInputFormShape } from "../../validations";
import { CondenserSectionForm } from "./condenserSection";
import { FurnaceSectionForm } from "./furnaceSection";
import { SystemSectionForm } from "./systemSection";

export function EquipmentInformationForm() {
  const form = useFormContext<EquipmentProfileInputFormShape>();
  const includesFurnace = form.watch("equipmentInfo.System.includes");

  return (
    <div className="overflow-hidden rounded-md border border-solid border-gray-200 bg-white text-black/[87%] shadow-md transition-shadow">
      <div className="flex items-center p-4">
        <h2 className="text-brand-500 m-0 text-2xl font-normal leading-5">
          Equipment Information
        </h2>
      </div>
      <div className="p-4 last:pb-6">
        <LabeledSectionNext className="grid gap-2" label="General">
          <SystemSectionForm />
        </LabeledSectionNext>
        <LabeledSectionNext className="grid gap-2" label="Condenser Unit">
          <CondenserSectionForm />
        </LabeledSectionNext>
        {includesFurnace ? (
          <LabeledSectionNext className="grid gap-2" label="Furnace Unit">
            <FurnaceSectionForm />
          </LabeledSectionNext>
        ) : null}
      </div>
    </div>
  );
}
