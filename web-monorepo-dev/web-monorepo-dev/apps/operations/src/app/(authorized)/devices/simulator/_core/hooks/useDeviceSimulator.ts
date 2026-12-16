import { toast } from "@nclarity/ui";
import { zodResolver } from "@hookform/resolvers/zod";
import { Equipment, TelemetryData } from "@nclarityai/contracts";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";

import useGetAllEquipmentQuery from "@/app/(authorized)/devices/_core/queries/useGetAllEquipment";
import { DeviceSimulationService } from "@/app/(authorized)/devices/simulator/_core/deviceSimulation";
import {
  SimulationFormValues,
  simulationFormSchema,
  simulationFormTelemetryDefaultValue,
} from "@/app/(authorized)/devices/simulator/_core/validations";
import { useGetAllCorporationsQuery } from "@/core/queries/useGetAllAccounts.queries";

export function useDeviceSimulator() {
  const corporationsQuery = useGetAllCorporationsQuery();
  const equipmentQuery = useGetAllEquipmentQuery();

  const form = useForm<SimulationFormValues>({
    resolver: zodResolver(simulationFormSchema),
    defaultValues: {
      telemetry: [simulationFormTelemetryDefaultValue],
    },
  });

  const corporateWatcher = form.watch("corporateId");
  const pulsesOptions: Equipment[] = [];

  if (corporateWatcher && equipmentQuery.data?.equipment) {
    // Filter equipment by the selected corporate
    const filteredEquipment = equipmentQuery.data.equipment.filter(
      (equipment) =>
        equipment.building.customer.corporate.id.toString() ===
        corporateWatcher.toString(),
    );

    pulsesOptions.push(...filteredEquipment);
  }

  const sendDataMutation = useMutation({
    mutationFn: DeviceSimulationService.sendData,
    mutationKey: ["send-data-device-simulation"],
    retry: false,
  });

  const onSubmit = (values: SimulationFormValues) => {
    const now = new Date();
    const telemetryWithTs = values.telemetry.map((telemetry, index) => ({
      ...telemetry,
      ts: new Date().setMinutes(now.getMinutes() - index),
    }));

    const mutationPromise = sendDataMutation.mutateAsync({
      equipmentId: values.equipmentId,
      telemetry: telemetryWithTs as TelemetryData[],
    });

    toast.promise(mutationPromise, {
      loading: "Sending data for processing",
      success: "Data successfully sent for processing",
      error: "Unable to send data, please try again",
    });
  };

  return {
    corporationsQuery,
    equipmentQuery,
    form,
    pulsesOptions,
    onSubmit,
    sendDataMutation,
  };
}
