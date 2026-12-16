"use client";

import { Equipment } from "@nclarityai/contracts";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";

import { integrationsKeys } from "@/app/(private)/account/_core/integrationsKeys";
import { IntegrationsService } from "@/app/(private)/account/_core/services";
import { useActiveSession } from "@/app/(private)/virtual-pm/_core/queries/useActiveSession";
import { useInspectedEquipmentStore } from "@/app/(private)/virtual-pm/_core/store/inspected-equipment";
import { useVpmSessionStore } from "@/app/(private)/virtual-pm/_core/store/vpm-session-store";
import { getEquipmentDisplayName } from "@/core/helpers/getEquipmentDisplayName";
import { useBuildOpsJobs } from "../../queries/useBuildOpsJobs";
import { SidebarPanel } from "./sidebar-panel";

interface SidebarWrapperProps {
  siteMappingId: string | null;
  equipment?: Equipment[];
}

export function SidebarWrapper({
  siteMappingId,
  equipment,
}: SidebarWrapperProps) {
  const { buildingId } = useParams() as { buildingId: string };
  const { activeBuildOpsJob: storedJob } = useVpmSessionStore();
  const activeBuildOpsJob =
    storedJob?.buildingId === buildingId ? storedJob.job : null;
  const { inspectedEquipmentId } = useInspectedEquipmentStore();

  const { data: activeSession } = useActiveSession(buildingId);

  const { data: jobsData } = useBuildOpsJobs(
    buildingId,
    !!buildingId && !!activeSession,
  );

  const matchingJob =
    activeSession && jobsData?.status === "OK"
      ? jobsData.data.find((j) => j.id === activeSession.buildOpsJobId)
      : null;

  const effectiveJob = activeBuildOpsJob || matchingJob;

  const { data: assetMappings, isLoading } = useQuery({
    queryKey: integrationsKeys.buildopsAssetMappings(siteMappingId),
    queryFn: () =>
      IntegrationsService.getAssetMappings(siteMappingId as string),
    enabled: !!siteMappingId,
    staleTime: Infinity,
  });

  if (isLoading && !!siteMappingId) {
    return (
      <div className="w-[320px] shrink-0 animate-pulse rounded-xl bg-gray-100" />
    );
  }

  const isCurrentEquipmentMapped =
    !inspectedEquipmentId ||
    assetMappings?.some(
      (item) =>
        item.equipment.id === inspectedEquipmentId && item.mapping !== null,
    );

  const isUnmapped = !!inspectedEquipmentId && !isCurrentEquipmentMapped;

  const buildOpsMappedEquipmentIds = new Set(
    (assetMappings ?? [])
      .filter((item) => item.mapping !== null)
      .map((item) => item.equipment.id),
  );

  const buildOpsMappedEquipment = (equipment ?? [])
    .filter((e) => buildOpsMappedEquipmentIds.has(e.id))
    .map((e) => ({
      id: e.id,
      name: getEquipmentDisplayName(e),
    }));

  return (
    <div className="h-[calc(100vh-180px)] w-72 shrink-0 overflow-y-auto">
      <SidebarPanel
        buildingId={buildingId as string}
        equipment={buildOpsMappedEquipment}
        jobName={effectiveJob?.jobTypeName ?? ""}
        dueDate={effectiveJob?.dueDate ?? ""}
        isUnmapped={isUnmapped}
      />
    </div>
  );
}
