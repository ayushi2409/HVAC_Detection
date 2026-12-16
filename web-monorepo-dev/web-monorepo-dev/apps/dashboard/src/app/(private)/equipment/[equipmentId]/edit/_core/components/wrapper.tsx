"use client";

import { env } from "process";
import { useFormContext } from "react-hook-form";

import { EquipmentInformationForm } from "@/app/(private)/equipment/[equipmentId]/edit/_core/components/equipment-information/component";
import { InsightParametersForm } from "@/app/(private)/equipment/[equipmentId]/edit/_core/components/insightParameters";
import { SystemInformationForm } from "@/app/(private)/equipment/[equipmentId]/edit/_core/components/system-information";

export function EquipmentEditFeature() {
  const form = useFormContext();

  return (
    <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-2">
      <EquipmentInformationForm />
      <div>
        <SystemInformationForm />
        <InsightParametersForm />
      </div>
      {env.NEXT_PUBLIC_MODE === "local" ? (
        <pre>{JSON.stringify(form.formState.errors, null, 2)}</pre>
      ) : null}
    </div>
  );
}
