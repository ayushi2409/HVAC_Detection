import { toast } from "@nclarity/ui";
import { TelemetryData } from "@nclarityai/contracts";
import { useMutation } from "@tanstack/react-query";
import { useEffect } from "react";
import { useFormContext } from "react-hook-form";

import { SimulationFormValues } from "@/app/(authorized)/devices/simulator/_core/validations";
import { createStore } from "@/core/helpers/createStore";
import { DeviceSimulationService } from "../deviceSimulation";

export type TelemetryCalculationStore = {
  shouldCalculate: boolean;
};
export const telemetryCalculationsStore =
  createStore<TelemetryCalculationStore>({
    shouldCalculate: false,
  });

export function useTelemetryCalculations() {
  const { getValues, trigger } = useFormContext<SimulationFormValues>();

  const calculationsMutation = useMutation({
    mutationFn: DeviceSimulationService.getCalculatedValues,
    mutationKey: ["telemetry-calculations-request"],
  });

  useEffect(() => {
    const unsubscribe = telemetryCalculationsStore.subscribe(
      ({ shouldCalculate }) => {
        if (shouldCalculate) {
          trigger().then((isValid) => {
            if (!isValid) {
              return;
            }

            const values = getValues();

            const promise = calculationsMutation.mutateAsync({
              telemetry: values.telemetry as TelemetryData[],
              equipmentId: values.equipmentId,
            });

            toast.promise(promise, {
              success: "Data calculated successfully",
              loading: "Calculating values",
              error: "Unable to calculate data, please try again",
            });
          });
        }
      },
    );

    return () => {
      unsubscribe();

      telemetryCalculationsStore.setState(() => ({
        shouldCalculate: false,
      }));
    };
  });

  return {
    calculationsMutation,
  };
}
