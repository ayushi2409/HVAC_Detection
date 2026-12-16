import { toast } from "@nclarity/ui";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { useRef } from "react";
import { useFieldArray, useForm } from "react-hook-form";

import EquipmentService from "@/app/(private)/equipment/_core/service.client";
import {
  ScheduleFormData,
  scheduleSchema,
} from "../validations/equipmentScheduleValidation";

export function useScheduleForm() {
  const params = useParams<{ equipmentId: string }>();
  const queryClient = useQueryClient();
  const equipmentSchedulesQuery = useQuery({
    queryKey: ["equipmentSchedules", params.equipmentId],
    queryFn: () =>
      EquipmentService.getEquipmentSchedule({
        equipmentId: params.equipmentId,
      }),
  });

  const toastId = useRef<string | number>("");

  const form = useForm<ScheduleFormData>({
    resolver: zodResolver(scheduleSchema),
    defaultValues: async () => {
      const schedules =
        equipmentSchedulesQuery.data?.map((schedule) => ({
          originalId: schedule.id,
          id: schedule.id,
          days: schedule.days.map((day) => day),
          timeRanges: schedule.timeRanges,
        })) || [];

      return {
        equipmentId: params.equipmentId,
        schedules,
      };
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "schedules",
  });

  const createScheduleMutation = useMutation({
    mutationFn: EquipmentService.createEquipmentSchedule,
    mutationKey: ["createSchedule"],
    onSuccess: () => {
      toast.success("Schedule created", {
        id: toastId.current,
      });

      queryClient.invalidateQueries({
        queryKey: ["equipmentSchedules", params.equipmentId],
      });
    },
    onError: () => {
      toast.error("Failed to create Schedule", {
        id: toastId.current,
      });
    },
  });

  const deleteScheduleMutation = useMutation({
    mutationFn: EquipmentService.deleteEquipmentSchedule,
    mutationKey: ["deleteSchedule"],
    onError: () => {
      toast.error("Failed to remove schedule.", {
        id: toastId.current,
      });
    },
  });

  const removeSchedule = (id: string, idx: number) => {
    deleteScheduleMutation.mutate(
      {
        equipmentId: params?.equipmentId,
        scheduleId: id,
      },
      {
        onSuccess: () => {
          toast.success("Schedule removed.", {
            id: toastId.current,
          });

          remove(idx);

          queryClient.invalidateQueries({
            queryKey: ["equipmentSchedules", params.equipmentId],
          });
        },
      },
    );
  };

  const deleteScheduleItemMutation = useMutation({
    mutationFn: EquipmentService.deleteEquipmentScheduleItem,
    mutationKey: ["deleteEquipmentScheduleItem"],
    onSuccess: () => {
      toast.success("Schedule item removed.", {
        id: toastId.current,
      });

      queryClient.invalidateQueries({
        queryKey: ["equipmentSchedules", params.equipmentId],
      });
    },
    onError: () => {
      toast.error("Failed to remove schedule item.", {
        id: toastId.current,
      });
    },
  });

  const deleteScheduleItem = (id: string, type: "day" | "time-range") => {
    deleteScheduleItemMutation.mutate({
      equipmentId: params?.equipmentId,
      type,
      itemId: id,
    });
  };

  const editScheduleMutation = useMutation({
    mutationFn: EquipmentService.updateEquipmentSchedule,
    mutationKey: ["editSchedule"],
    onSuccess: () => {
      toast.success("Schedule edited", {
        id: toastId.current,
      });

      queryClient.invalidateQueries({
        queryKey: ["equipmentSchedules", params.equipmentId],
      });
    },
    onError: () => {
      toast.error("Failed to edit Schedule", {
        id: toastId.current,
      });
    },
  });

  const onSubmit = async (data: ScheduleFormData) => {
    const isEditing = data.schedules.some((schedule) => schedule.originalId);

    const normalizedSchedules = data.schedules.map(
      ({ originalId, ...rest }) => ({
        ...(originalId ? { id: originalId } : {}),
        ...rest,
      }),
    );

    const payload = {
      equipmentId: data.equipmentId,
      schedules: normalizedSchedules,
    };

    if (isEditing) {
      await editScheduleMutation.mutateAsync({
        equipmentId: params.equipmentId,
        payload,
      });
    } else {
      await createScheduleMutation.mutateAsync({
        equipmentId: params.equipmentId,
        payload,
      });
    }
  };

  return {
    form,
    onSubmit,
    scheduleFields: fields,
    addSchedule: () =>
      append({
        days: [],
        timeRanges: [{ startTime: "", endTime: "" }],
      }),
    remove, //method from useFieldArray
    removeSchedule,
    removeScheduleItem: deleteScheduleItem,
    isSubmitting:
      form.formState.isSubmitting ||
      createScheduleMutation.isLoading ||
      editScheduleMutation.isLoading ||
      deleteScheduleItemMutation.isLoading,
    isRemoving: deleteScheduleItemMutation?.isLoading,
  };
}
