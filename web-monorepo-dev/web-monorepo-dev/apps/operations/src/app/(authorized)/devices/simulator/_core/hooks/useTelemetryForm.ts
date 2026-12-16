import { useFieldArray, useFormContext } from "react-hook-form";

import { SimulationFormValues } from "@/app/(authorized)/devices/simulator/_core/validations";

export function useTelemetryForm() {
  const { watch } = useFormContext<SimulationFormValues>();

  const fieldArray = useFieldArray({
    name: "telemetry",
  });

  const equipmentId = watch("equipmentId");

  return {
    fieldArray,
    shouldShowForm: !!equipmentId,
  };
}
