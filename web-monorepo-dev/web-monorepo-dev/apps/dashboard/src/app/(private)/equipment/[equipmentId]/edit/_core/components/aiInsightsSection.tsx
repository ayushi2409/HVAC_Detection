"use client";

import { Switch, toast } from "@nclarity/ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams } from "next/navigation";

import EquipmentService from "@/app/(private)/equipment/_core/service.client";
import { equipmentKeys } from "@/core/factories/queryKeys.factory";
import { useFeatureFlag } from "@/core/hooks/useFeatureFlag";
import { useGetEquipmentByIdQuery } from "@/core/queries/equipment.queries";

export function AiInsightsSection() {
  const { equipmentId } = useParams<{ equipmentId: string }>();
  const queryClient = useQueryClient();
  const isActiveInsightsEnabled = useFeatureFlag(
    "active_insights_enablement",
    false,
  );
  const equipmentQuery = useGetEquipmentByIdQuery(equipmentId);
  // `deviceId` on the aifault endpoints is the equipment's pulse id.
  const deviceId = equipmentQuery.data?.pulseId;

  const enableModelMutation = useMutation({
    mutationFn: (enableModel: boolean) =>
      EquipmentService.enableInsightsModel({
        deviceId: deviceId ?? "",
        enableModel,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: equipmentKeys.detail(equipmentId),
      });
    },
    onError: () => {
      // Clears mutation.variables so the switch falls back to the server value.
      enableModelMutation.reset();
      toast.error("Unable to update model. Please try again.");
    },
  });

  if (!isActiveInsightsEnabled) {
    return null;
  }

  // The value being written wins while the request is pending, otherwise the
  // switch reflects the server value.
  const enabled: boolean =
    enableModelMutation.variables ?? equipmentQuery.data?.modelActive ?? false;

  const handleCheckedChange = (checked: boolean) => {
    enableModelMutation.mutate(checked);
  };

  return (
    <div className="overflow-hidden rounded-md border border-solid border-gray-200 bg-white text-black/[87%] shadow-md transition-shadow">
      <div className="flex items-center p-4">
        <h2 className="text-brand-500 m-0 text-2xl font-normal leading-5">
          Model Insights
        </h2>
      </div>
      <div className="p-4 last:pb-6">
        <div className="flex items-center justify-between">
          <span className="text-base">Model Enabled</span>
          <Switch
            checked={enabled}
            disabled={enableModelMutation.isLoading || !deviceId}
            onCheckedChange={handleCheckedChange}
          />
        </div>
      </div>
    </div>
  );
}
