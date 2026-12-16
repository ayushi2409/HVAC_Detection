"use client";

import { LabeledSectionNext } from "@nclarity/ui";

import { SystemInformationCondenserSection } from "./condenser/component";
import { SystemInformationEvaporatorSection } from "./evaporator/component";
import { SystemInformationGeneralSection } from "./general/component";

export function SystemInformationForm() {
  return (
    <div className="overflow-hidden rounded-md border border-solid border-gray-200 bg-white text-black/[87%] shadow-md transition-shadow">
      <div className="flex items-center p-4">
        <h2 className="text-brand-500 m-0 text-2xl font-normal leading-5">
          System Information
        </h2>
      </div>
      <div className="p-4 last:pb-6">
        <LabeledSectionNext className="grid gap-1" label="Profile">
          <SystemInformationGeneralSection />
        </LabeledSectionNext>
        <LabeledSectionNext label="Condenser" className="grid gap-1">
          <SystemInformationCondenserSection />
        </LabeledSectionNext>
        <LabeledSectionNext label="Evaporator" className="grid gap-1">
          <SystemInformationEvaporatorSection />
        </LabeledSectionNext>
      </div>
    </div>
  );
}
