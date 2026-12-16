"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams, useRouter, useSearchParams } from "next/navigation";

import { BuildingMapping } from "@/app/(private)/account/(build-ops)/integrations/buildOps/_core/components/building-mapping";
import { integrationsKeys } from "@/app/(private)/account/_core/integrationsKeys";
import { IntegrationsService } from "@/app/(private)/account/_core/services";

export default function BuildingMappingPage() {
  const { buildingId } = useParams<{ buildingId: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialEditMode = searchParams.get("edit") === "true";
  const returnTo = searchParams.get("returnTo");

  const { data: siteMappings = [], isLoading } = useQuery({
    queryKey: integrationsKeys.buildopsSiteMappings(),
    queryFn: () => IntegrationsService.getBuildOpsSiteMappings(),
    staleTime: Infinity,
  });

  if (isLoading) return null;

  const existingMapping = siteMappings.find(
    (m) => m.building.id === buildingId,
  )?.mapping;

  const initialMapping = existingMapping
    ? {
        siteId: existingMapping.buildOpsSiteId,
        siteName: existingMapping.buildOpsSiteName,
        siteMappingId: existingMapping.id,
      }
    : undefined;

  return (
    <BuildingMapping
      buildingId={buildingId}
      initialMapping={initialMapping}
      initialEditMode={initialEditMode}
      onComplete={() => {
        if (
          returnTo &&
          returnTo.startsWith("/") &&
          !returnTo.startsWith("//")
        ) {
          router.push(returnTo);
        } else {
          router.push("/account/integrations/buildOps/buildings");
        }
      }}
    />
  );
}
