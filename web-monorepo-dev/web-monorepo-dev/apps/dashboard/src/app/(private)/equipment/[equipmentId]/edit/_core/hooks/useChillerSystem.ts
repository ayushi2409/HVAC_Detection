import { toast } from "@nclarity/ui";
import { xEquipmentProfiles } from "@nclarityai/contracts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, useSearchParams } from "next/navigation";
import { useRef } from "react";

import { CTRange } from "@/app/(private)/equipment/_core/service.client";
import { equipmentKeys, pulsesKeys } from "@/core/factories/queryKeys.factory";
import EquipmentProfileService from "@/core/services/equipmentProfile.service";
import { transformToEquipmentProfile } from "../transformers/transformToEquipmentProfile";
import { ChillerEquipmentOutputFormShape } from "../validations/chillerEquipmentFormSchema";

export function useChillerSystem(
  equipmentProfile?: xEquipmentProfiles.EquipmentProfile,
) {
  const toastId = useRef<string | number>("");
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const params = useParams<{ equipmentId: string }>();
  const equipmentProfileId = searchParams.get("equipmentProfileId");

  const updateMutation = useMutation({
    mutationFn: EquipmentProfileService.updateEquipmentProfileById,
    mutationKey: ["updateChillerEquipmentProfile"],
    onMutate: () => {
      toastId.current = toast.loading("Updating Chiller Profile");
    },
    onSuccess: () => {
      toast.success("Chiller Profile updated", {
        id: toastId.current,
      });
      queryClient.invalidateQueries({
        queryKey: pulsesKeys.config(equipmentProfileId as string),
      });
      queryClient.invalidateQueries({
        queryKey: equipmentKeys.detail(params.equipmentId),
      });
    },
    onError: () => {
      toast.error("Failed to update Chiller Profile", {
        id: toastId.current,
      });
    },
  });

  const setupMutation = useMutation({
    mutationFn: EquipmentProfileService.equipmentProfileSetup,
    mutationKey: ["setupChillerEquipmentProfile"],
    onMutate: () => {
      toastId.current = toast.loading("Creating Chiller Profile");
    },
    onSuccess: () => {
      toast.success("Chiller Profile created", {
        id: toastId.current,
      });
      queryClient.invalidateQueries({
        queryKey: pulsesKeys.config(equipmentProfileId as string),
      });
      queryClient.invalidateQueries({
        queryKey: equipmentKeys.detail(params.equipmentId),
      });
    },
    onError: () => {
      toast.error("Failed to create Chiller Profile", {
        id: toastId.current,
      });
    },
  });

  const onSubmit = async (formValues: ChillerEquipmentOutputFormShape) => {
    const mutationParams = transformToEquipmentProfile(
      formValues,
      // Pending: When the nClarity contracts package is fixed, we should remove this type and use it from the package instead.
      equipmentProfile as xEquipmentProfiles.EquipmentProfile & {
        ctRange: keyof typeof CTRange;
        serialNumber: string;
      },
    );

    const payload = {
      equipmentProfileId: equipmentProfileId as string,
      equipmentId: params.equipmentId,
      equipmentProfile: {
        ...mutationParams.equipmentProfile,
        ctRange: mutationParams.equipmentProfile
          .ctRange as unknown as keyof typeof CTRange,
        serialNumber: mutationParams.equipmentProfile.serialNumber,
      } as unknown as xEquipmentProfiles.EquipmentProfile & {
        ctRange: keyof typeof CTRange;
        serialNumber: string;
      },
      systemProfile:
        mutationParams.systemProfile as unknown as xEquipmentProfiles.SystemProfile,
    };

    if (equipmentProfile?.isDefault) {
      await setupMutation.mutateAsync(payload);
    } else {
      await updateMutation.mutateAsync(payload);
    }
  };

  return { onSubmit };
}
