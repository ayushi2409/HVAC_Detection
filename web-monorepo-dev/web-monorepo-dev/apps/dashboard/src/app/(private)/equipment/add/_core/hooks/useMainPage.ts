"use client";

import { toast } from "@nclarity/ui";
import { zodResolver } from "@hookform/resolvers/zod";
import { EquipmentType } from "@nclarityai/contracts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { useRouter, useSearchParams } from "next/navigation";
import { useRef } from "react";
import { useForm } from "react-hook-form";

import { getBuildingDetailQueryDefinition } from "@/app/(private)/buildings/[buildingId]/_core/hooks/useGetBuildingQuery";
import { buildingsQueryKeys } from "@/app/(private)/buildings/_core/queryKeys";
import { useGetAllDeviceQuery } from "@/app/(private)/devices/_core/queries";
import EquipmentService, {
  CreatedEquipmentResponse,
} from "@/app/(private)/equipment/_core/service.client";
import { alertsKeys, equipmentKeys } from "@/core/factories/queryKeys.factory";
import { getEquipmentByIdQueryDef } from "@/core/queries/equipment.queries";
import {
  EquipmentAddFormPrerequisites,
  equipmentAddFormPrerequisites,
} from "../types";

export function useMainPageForEquipmentAdd() {
  useGetAllDeviceQuery("Unassigned");

  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const toastId = useRef<string | number>("");

  const equipmentId = searchParams.get("equipmentId");
  const buildingId = searchParams.get("buildingId");

  const form = useForm({
    resolver: zodResolver(equipmentAddFormPrerequisites),
    defaultValues: async () => {
      if (!!equipmentId) {
        const equipment = await queryClient.fetchQuery(
          getEquipmentByIdQueryDef(equipmentId!),
        );

        return {
          customerId: equipment.building.customerId,
          buildingId: equipment.building.id,
          deviceId: "",
          kind: equipment.type,
        };
      }

      if (!!buildingId) {
        const building = await queryClient.fetchQuery(
          getBuildingDetailQueryDefinition(buildingId!),
        );

        return {
          customerId: building.customerId,
          buildingId: building.id,
          deviceId: "",
          kind: EquipmentType.Packaged,
        };
      }

      return {
        customerId: "",
        buildingId: "",
        deviceId: "",
        kind: EquipmentType.Packaged,
      };
    },
  });

  const equipmentAddMutation = useMutation<
    CreatedEquipmentResponse,
    AxiosError,
    EquipmentAddFormPrerequisites
  >({
    mutationFn: EquipmentService.createEquipment,
    mutationKey: ["createEquipment"],
    onSuccess: (response) => {
      toast.success("Equipment created successfully", {
        id: toastId.current,
      });
      router.push(
        `/equipment/${response.data.id}/edit?equipmentProfileId=${response.data.documentId}`,
      );

      queryClient.invalidateQueries(alertsKeys.severitySummary);
      queryClient.invalidateQueries({
        queryKey: [...equipmentKeys.list],
      });
      queryClient.invalidateQueries({
        queryKey: buildingsQueryKeys.list,
      });
    },
    onMutate: () => {
      toastId.current = toast.loading("Creating equipment");
    },
    onError: () => {
      toast.error("Unable to save information, please try again later", {
        id: toastId.current,
      });
    },
    retry: false,
  });

  const addDeviceToEquipmentMutation = useMutation({
    mutationFn: (payload: { equipmentId: string; deviceId: string }) =>
      EquipmentService.updateEquipment({
        id: payload.equipmentId,
        deviceId: payload.deviceId,
      }),
    mutationKey: [`addDeviceToEquipment-${equipmentId}`],
    onError: (error) => {
      console.error(error);
      toast.error("Unable to add device to equipment, please try again", {
        id: toastId.current,
      });
    },
    onSuccess: (response) => {
      toast.success("Device added successfully", {
        id: toastId.current,
      });
      router.push(
        `/equipment/${response.id}/edit?equipmentProfileId=${response.documentId}`,
      );
    },
    onMutate: () => {
      toastId.current = toast.loading("Adding device");
    },
    retry: false,
  });

  const onSubmit = form.handleSubmit(async (values) => {
    if (equipmentId) {
      addDeviceToEquipmentMutation.mutate({
        equipmentId: equipmentId,
        deviceId: values.deviceId as string,
      });
    } else {
      equipmentAddMutation.mutate(values);
    }
  });

  return {
    form,
    onSubmit,
    equipmentAddMutation,
  };
}
