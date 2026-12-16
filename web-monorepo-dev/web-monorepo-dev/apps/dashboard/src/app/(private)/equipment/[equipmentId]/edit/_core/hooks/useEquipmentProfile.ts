import { toast } from "@nclarity/ui";
import { xEquipmentProfiles } from "@nclarityai/contracts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, useSearchParams } from "next/navigation";
import posthog from "posthog-js";
import { useRef } from "react";

import { buildingsQueryKeys } from "@/app/(private)/buildings/_core/queryKeys";
import { transformToEquipmentProfile } from "@/app/(private)/equipment/[equipmentId]/edit/_core/transformers/fromEquipmentFormShape";
import { transformToEquipmentFormShape } from "@/app/(private)/equipment/[equipmentId]/edit/_core/transformers/toEquipmentFormShape";
import { EquipmentProfileOutputFormShape } from "@/app/(private)/equipment/[equipmentId]/edit/_core/validations";
import { CTRange } from "@/app/(private)/equipment/_core/service.client";
import { equipmentKeys, pulsesKeys } from "@/core/factories/queryKeys.factory";
import useGetEquipmentProfileQuery from "@/core/queries/equipmentProfile.queries";
import EquipmentProfileService, {
  UpdateEquipmentProfilePayload,
} from "@/core/services/equipmentProfile.service";

export function useEquipmentProfile() {
  const toastId = useRef<string | number>("");
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const params = useParams<{ equipmentId: string }>();
  const equipmentProfileId = searchParams.get("equipmentProfileId");

  const equipmentProfileQuery = useGetEquipmentProfileQuery(
    equipmentProfileId!,
  );

  if (!equipmentProfileId) {
    throw new Error("Equipment Profile ID is required");
  }

  const updateProfileMutation = useMutation({
    mutationFn: EquipmentProfileService.updateEquipmentProfileById,
    mutationKey: ["updateEquipmentProfile"],
    onMutate: () => {
      toastId.current = toast.loading("Updating Pulse Configuration");
    },
    onSuccess: () => {
      toast.success("Pulse Configuration Updated", {
        id: toastId.current,
      });

      queryClient.invalidateQueries({
        queryKey: pulsesKeys.config(equipmentProfileId),
      });

      queryClient.invalidateQueries({
        queryKey: buildingsQueryKeys.list,
      });

      queryClient.invalidateQueries({
        queryKey: [...equipmentKeys.list],
      });
    },
    onError: () => {
      toast.error("Unable to update the Pulse Configuration", {
        id: toastId.current,
      });
    },
  });

  const createEquipmentProfileMutation = useMutation({
    mutationFn: EquipmentProfileService.equipmentProfileSetup,
    mutationKey: ["createEquipmentProfile"],
    onMutate: () => {
      toastId.current = toast.loading("Profiling Pulse");
    },
    onSuccess: () => {
      toast.success("Pulse Profiled Successfully", {
        id: toastId.current,
      });

      queryClient.invalidateQueries({
        queryKey: pulsesKeys.config(equipmentProfileId),
      });

      queryClient.invalidateQueries({
        queryKey: buildingsQueryKeys.list,
      });

      queryClient.invalidateQueries({
        queryKey: [...equipmentKeys.list],
      });
    },
    onError: () => {
      toast.error("Unable to profile Pulse", {
        id: toastId.current,
      });
    },
  });

  const onSubmit = async (values: EquipmentProfileOutputFormShape) => {
    const transformedPayload = transformToEquipmentProfile(
      values,
      equipmentProfileQuery.data!,
    );
    // send data to the form with the payload coming from the mutation
    // Pending: When the nClarity contracts package is fixed, we should remove this type and use it from the package instead.
    let mutationResult: xEquipmentProfiles.EquipmentProfile & {
      ctRange: keyof typeof CTRange;
      serialNumber: string;
    };

    let mutationParams = {
      equipmentProfileId: equipmentProfileId,
      equipmentId: params.equipmentId,
    } as UpdateEquipmentProfilePayload;

    mutationParams = {
      ...mutationParams,
      systemProfile: transformedPayload.systemProfile,
      equipmentProfile: {
        ...transformedPayload,
        ctRange: transformedPayload.ctRange,
        serialNumber: transformedPayload.serialNumber,
        systemProfile: undefined,
      },
    } as unknown as UpdateEquipmentProfilePayload;

    if (values.isDefaultProfile) {
      mutationResult = await createEquipmentProfileMutation.mutateAsync(
        mutationParams,
      );
    } else {
      mutationResult = await updateProfileMutation.mutateAsync(mutationParams);
    }

    queryClient.invalidateQueries({
      queryKey: [...equipmentKeys.list],
    });

    if (!mutationResult) {
      posthog.captureException(new Error("Unable to update equipment profile"));

      return;
    }

    // Pending: When the nClarity contracts package is fixed, we should remove this type and use it from the package instead.
    return transformToEquipmentFormShape({
      equipmentConfig: mutationResult,
      equipmentId: params.equipmentId,
      deviceId: equipmentProfileId,
    });
  };

  return {
    onSubmit,
  };
}
