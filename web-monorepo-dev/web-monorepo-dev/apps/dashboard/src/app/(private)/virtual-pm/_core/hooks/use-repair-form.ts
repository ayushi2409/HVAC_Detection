"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";

import {
  repairFormSchema,
  type RepairFormValues,
} from "../components/sidebar/repairs/job/repair-form.schema";
import { useInspectedEquipmentStore } from "../store/inspected-equipment";
import { useSidebarState } from "../store/use-sidebar-state";
import { useVpmSessionStore } from "../store/vpm-session-store";
import { JobTypeCategory } from "../types/vpm-session";
import { extractRepairDescriptionBase } from "../utils/repair-description";
import { useBuildOpsDepartments } from "./use-buildops-departments";
import { useBuildOpsJobTypes } from "./use-buildops-job-types";
import { useBuildOpsServiceAgreements } from "./use-buildops-service-agreements";
import { useRepairMutations } from "./use-repair-mutations";
import { useRepairs } from "./use-repairs";

type EquipmentItem = {
  id: string;
  name: string;
};

export function useRepairForm(sessionId: string, equipment: EquipmentItem[]) {
  const backToList = useSidebarState((s) => s.backToList);
  const editingRepairId = useSidebarState((s) => s.editingRepairId);
  const isEditing = Boolean(editingRepairId);
  const activeBuildOpsJob = useVpmSessionStore((s) => s.activeBuildOpsJob?.job);
  const inspectedEquipmentId = useInspectedEquipmentStore(
    (s) => s.inspectedEquipmentId,
  );

  const repairsQuery = useRepairs(sessionId);
  const editingRepair = (repairsQuery.data ?? []).find(
    (r) => r.id === editingRepairId,
  );
  const existingEquipmentIds = new Set(
    (repairsQuery.data ?? []).map((r) => r.equipmentId),
  );
  const currentEquipmentAlreadyHasRepair =
    !isEditing &&
    Boolean(inspectedEquipmentId) &&
    existingEquipmentIds.has(inspectedEquipmentId ?? "");

  const departmentsQuery = useBuildOpsDepartments(sessionId);
  const departments = departmentsQuery.data ?? [];
  const noDepartmentsAvailable = departments.length === 0;

  const jobTypesQuery = useBuildOpsJobTypes(JobTypeCategory.JOB);
  const jobTypes = jobTypesQuery.data ?? [];
  const noJobTypesAvailable = jobTypes.length === 0;

  const jobServiceAgreementId = activeBuildOpsJob?.serviceAgreementId ?? null;
  const buildOpsCustomerId = activeBuildOpsJob?.customerId;

  const serviceAgreementsQuery =
    useBuildOpsServiceAgreements(buildOpsCustomerId);
  const serviceAgreements = serviceAgreementsQuery.data;
  const isLoadingAgreements = serviceAgreementsQuery.isLoadingAgreements;

  const prefilledServiceAgreement = jobServiceAgreementId ?? "";

  const defaultValues: RepairFormValues =
    isEditing && editingRepair
      ? {
          title: editingRepair.title,
          equipmentId: editingRepair.equipmentId,
          serviceAgreementId: editingRepair.serviceAgreementId,
          buildOpsDepartmentId: editingRepair.buildOpsDepartmentId,
          jobTypeId: editingRepair.jobTypeId ?? "",
          description:
            editingRepair.compiledDescription ??
            editingRepair.description ??
            "",
        }
      : {
          title: "",
          equipmentId: inspectedEquipmentId ?? "",
          serviceAgreementId: prefilledServiceAgreement,
          buildOpsDepartmentId: "",
          jobTypeId: "",
          description: "",
        };

  const form = useForm<RepairFormValues>({
    resolver: zodResolver(repairFormSchema),
    defaultValues,
    values: isEditing ? defaultValues : undefined,
    resetOptions: { keepDirtyValues: true },
  });

  useEffect(() => {
    if (!isEditing && inspectedEquipmentId) {
      form.setValue("equipmentId", inspectedEquipmentId);
    }
  }, [inspectedEquipmentId, isEditing, form]);

  const { createRepair, updateRepair } = useRepairMutations(sessionId);

  const onSubmit = form.handleSubmit((values) => {
    // Only save the base text, not the appended task blocks.
    const descriptionBase = extractRepairDescriptionBase(
      values.description ?? "",
    );

    if (isEditing) {
      updateRepair.mutate(
        {
          repairId: editingRepairId ?? "",
          payload: {
            title: values.title,
            description: descriptionBase,
            buildOpsDepartmentId: values.buildOpsDepartmentId,
            serviceAgreementId: values.serviceAgreementId,
            jobTypeId: values.jobTypeId,
          },
        },
        {
          onSuccess: () => {
            form.reset();
            backToList();
          },
        },
      );
    } else {
      createRepair.mutate(
        {
          equipmentId: values.equipmentId,
          title: values.title,
          description: descriptionBase,
          buildOpsDepartmentId: values.buildOpsDepartmentId,
          serviceAgreementId: values.serviceAgreementId,
          jobTypeId: values.jobTypeId,
        },
        {
          onSuccess: () => {
            form.reset();
            backToList();
          },
        },
      );
    }
  });

  const isSubmitting = isEditing
    ? updateRepair.isLoading
    : createRepair.isLoading;

  const onCancel = () => {
    form.reset();
    backToList();
  };

  const equipmentName =
    equipment.find((e) => e.id === inspectedEquipmentId)?.name ?? "";
  const subtitle = equipmentName || undefined;

  return {
    form,
    onSubmit,
    onCancel,
    isEditing,
    isSubmitting,
    subtitle,
    equipmentName,
    currentEquipmentAlreadyHasRepair,
    departments,
    noDepartmentsAvailable,
    jobTypes,
    noJobTypesAvailable,
    serviceAgreements,
    isLoadingAgreements,
    jobServiceAgreementId,
  };
}
