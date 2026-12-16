import { toast } from "@nclarity/ui";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";

import { TelemetryHistoryService } from "@/features/telemetry-history/services";
import {
  TelemetryHistoryFormValues,
  telemetryHistoryFormSchema,
} from "@/features/telemetry-history/validations";

export function useTelemetryHistory() {
  const telemetryHistoryMutation = useMutation({
    mutationFn: TelemetryHistoryService.requestTelemetryHistory,
    mutationKey: ["telemetry-history-request"],
  });
  const queryClient = useQueryClient();
  const form = useForm<TelemetryHistoryFormValues>({
    resolver: zodResolver(telemetryHistoryFormSchema),
    defaultValues: {
      equipment: [],
      exportType: "CSV",
    },
  });

  const onSubmit = (values: TelemetryHistoryFormValues) => {
    const res = telemetryHistoryMutation
      .mutateAsync({
        startDate: new Date(values.dateFrom).getTime(),
        endDate: values.dateTo
          ? new Date(values.dateTo).getTime()
          : new Date().getTime(),
        equipmentIds: values.equipment,
        exportType: values.exportType,
      })
      .then(() => {
        form.reset();
        queryClient.invalidateQueries(["telemetry-exports", "list"]);
      });

    toast.promise(res, {
      loading: "Requesting telemetry history...",
      success: "Telemetry history requested",
      error: "Error requesting telemetry history",
    });
  };

  return {
    form,
    onSubmit,
  };
}
