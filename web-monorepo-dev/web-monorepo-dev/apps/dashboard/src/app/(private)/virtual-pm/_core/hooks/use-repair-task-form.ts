/* eslint-disable import/no-unresolved */
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { useRef } from "react";
import { useForm } from "react-hook-form";

import ChartsService from "@/app/(private)/equipment/[equipmentId]/details/_core/service";
import { getTelemetryKeyFullLabel } from "@/core/helpers/getTelemetryKeyFullLabel";
import {
  repairTaskFormSchema,
  type RepairTaskFormValues,
} from "../components/sidebar/repairs/task/repair-task-form.schema";
import { VirtualPMQueryKeys } from "../queries/queryKeys";
import { VirtualPMService } from "../services/client";
import { useDateRangeStore } from "../store/date-range";
import { useInspectedEquipmentStore } from "../store/inspected-equipment";
import { useSidebarState } from "../store/use-sidebar-state";
import { useVpmSessionStore } from "../store/vpm-session-store";
import { useRepairDetail } from "./use-repair-detail";
import { useRepairTaskMutations } from "./use-repair-task-mutations";
import { useSnapshotFlags } from "./use-snapshot-flags";

type EquipmentItem = {
  id: string;
  name: string;
};

export function useRepairTaskForm(
  sessionId: string,
  equipment: EquipmentItem[],
) {
  const selectedRepairId = useSidebarState((s) => s.selectedRepairId);
  const editingTaskId = useSidebarState((s) => s.editingTaskId);
  const isEditing = Boolean(editingTaskId);
  const backToDetail = useSidebarState((s) => s.backToDetail);
  const backToList = useSidebarState((s) => s.backToList);

  const repairQuery = useRepairDetail(sessionId, selectedRepairId);
  const editingTask = (repairQuery.data?.repairTasks ?? []).find(
    (t) => t.id === editingTaskId,
  );

  const { inspectedEquipmentId, vpmType } = useInspectedEquipmentStore();
  const selectedSnapshotsInSession = useVpmSessionStore(
    (s) => s.selectedSnapshots,
  );
  const repairEquipmentId =
    repairQuery.data?.equipmentId ?? inspectedEquipmentId;
  const inUseSnapshotId = selectedSnapshotsInSession.find(
    (s) => s.equipmentId === repairEquipmentId,
  )?.vpmSnapshotId;

  const flagsQuery = useSnapshotFlags(inUseSnapshotId);
  const flagOptions = (flagsQuery.data ?? []).map((flag) => ({
    label: getTelemetryKeyFullLabel(flag.variableName) ?? flag.variableName,
    value: flag.id,
  }));

  const mergedFlagOptions =
    isEditing && editingTask
      ? [
          ...flagOptions,
          ...(editingTask.flaggedValues ?? [])
            .filter(
              (repairFlag) =>
                repairFlag.vpmFlagId &&
                !flagOptions.some((o) => o.value === repairFlag.vpmFlagId),
            )
            .map((repairFlag) => ({
              label:
                getTelemetryKeyFullLabel(repairFlag.flag.variableName) ??
                repairFlag.flag.variableName,
              value: repairFlag.vpmFlagId,
            })),
        ]
      : flagOptions;

  const noFlagsAvailable = mergedFlagOptions.length === 0;
  const { from, to } = useDateRangeStore();
  const snapshotsQuery = useQuery({
    queryKey: VirtualPMQueryKeys.snapshotsByRange(
      from,
      to,
      inspectedEquipmentId as string,
      vpmType,
    ),
    queryFn: () =>
      VirtualPMService.getSnapshotByEquipmentId({
        equipmentId: inspectedEquipmentId as string,
        vpmType,
        startDate: from.toISOString(),
        endDate: to.toISOString(),
      }),
    enabled: !!inspectedEquipmentId && !!vpmType,
  });
  const snapshotData = snapshotsQuery.data?.find(
    (s) => s.id === inUseSnapshotId,
  );
  const totalSnapshots = snapshotsQuery.data?.length ?? 0;
  const inUseIndex = inUseSnapshotId
    ? snapshotsQuery.data?.findIndex((s) => s.id === inUseSnapshotId) ?? -1
    : -1;
  const inUseSnapshotNumber =
    inUseIndex >= 0 ? totalSnapshots - inUseIndex : null;
  const snapshotNumber = inUseSnapshotNumber ?? 0;

  const measuresQuery = useQuery({
    queryKey: ["measures", inspectedEquipmentId],
    queryFn: () => ChartsService.getChartMeasures(),
    enabled: !!inspectedEquipmentId,
  });
  const measures = measuresQuery.data ?? [];

  const flags = flagsQuery.data ?? [];

  const defaultValues: RepairTaskFormValues =
    isEditing && editingTask
      ? {
          title: editingTask.title,
          flagIds:
            editingTask.flaggedValues
              ?.map((rf) => rf.vpmFlagId)
              .filter(Boolean) ?? [],
          description: editingTask.description ?? "",
        }
      : {
          title: "",
          flagIds: [],
          description: "",
        };

  const form = useForm<RepairTaskFormValues>({
    resolver: zodResolver(repairTaskFormSchema),
    defaultValues,
  });

  const prevSnapshotIdRef = useRef(inUseSnapshotId);

  if (prevSnapshotIdRef.current !== inUseSnapshotId) {
    prevSnapshotIdRef.current = inUseSnapshotId;
    if (!isEditing) {
      form.setValue("flagIds", []);
    }
  }

  const { createTask, updateTask } = useRepairTaskMutations(
    sessionId,
    selectedRepairId ?? "",
  );

  const onSubmit = form.handleSubmit((values) => {
    const afterSuccess = () => {
      form.reset();
      backToDetail();
    };

    if (isEditing) {
      updateTask.mutate(
        {
          taskId: editingTaskId ?? "",
          payload: {
            title: values.title,
            description: values.description ?? "",
            flagIds: values.flagIds,
          },
        },
        { onSuccess: afterSuccess },
      );
    } else {
      createTask.mutate(
        {
          title: values.title,
          description: values.description ?? "",
          flagIds: values.flagIds,
        },
        { onSuccess: afterSuccess },
      );
    }
  });

  const isSubmitting = isEditing ? updateTask.isLoading : createTask.isLoading;

  const onCancel = () => {
    form.reset();
    backToDetail();
  };

  const equipmentName =
    equipment.find((e) => e.id === repairQuery.data?.equipmentId)?.name ?? "";
  const repairTitle = repairQuery.data?.title ?? "";
  const headerSubtitle = equipmentName
    ? `${equipmentName}: ${repairTitle}`
    : repairTitle;

  return {
    form,
    onSubmit,
    onCancel,
    isEditing,
    isSubmitting,
    equipmentName,
    headerSubtitle,
    equipmentId: repairQuery.data?.equipmentId ?? "",
    selectedRepairId,
    backToList,
    flagOptions: mergedFlagOptions,
    noFlagsAvailable,
    flags,
    snapshotData,
    snapshotNumber,
    inUseSnapshotNumber,
    measures,
  };
}
