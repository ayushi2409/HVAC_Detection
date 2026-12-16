"use client";

import { Toggle } from "@nclarity/ui";

import {
  VpmType,
  setType,
  useInspectedEquipmentStore,
} from "../store/inspected-equipment";

export function VpmTypeSelector() {
  const { vpmType } = useInspectedEquipmentStore();

  return (
    <div className="flex h-10 flex-row items-center justify-between overflow-hidden rounded-md border border-solid border-gray-300">
      <Toggle
        aria-label="Toggle daily snapshot"
        pressed={vpmType === VpmType.Cooling}
        className="data-[state=on]:bg-brand h-full border-none px-4 text-base font-semibold transition-colors data-[state=on]:text-white"
        onClick={() => setType(VpmType.Cooling)}
      >
        Cooling
      </Toggle>
      <div className="h-4 w-px bg-gray-300" />
      <Toggle
        aria-label="Toggle weekly snapshot"
        pressed={vpmType === VpmType.Heating}
        className="data-[state=on]:bg-brand h-full border-none px-4 text-base font-semibold transition-colors data-[state=on]:text-white"
        onClick={() => setType(VpmType.Heating)}
      >
        Heating
      </Toggle>
    </div>
  );
}
