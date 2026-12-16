"use client";

import BuildOpsLogo from "@nclarity/ui/icons/buildOpsIcon.png";
import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Fragment } from "react";

import BuildOpsConnection from "@/app/(private)/account/(build-ops)/integrations/buildOps/_core/components/BuildOpsConnection";
import { ConnectSection } from "@/app/(private)/account/_core/components/ConnectSection";
import { ConnectPelicanModal } from "@/app/(private)/account/_core/components/connectPelicanModal";
import { integrationsKeys } from "@/app/(private)/account/_core/integrationsKeys";
import { IntegrationsService } from "@/app/(private)/account/_core/services";
import useAuthenticationContext from "@/core/contexts/Authentication/useAuthenticationContext";
import { useFeatureFlag } from "@/core/hooks/useFeatureFlag";

export default function IntegrationsPage() {
  const { user } = useAuthenticationContext();
  const router = useRouter();
  const searchParams = useSearchParams();
  const isBuildOpsOpen = searchParams.get("provider") === "buildops";
  const isBuildOpsEnabled = useFeatureFlag("buildOps-integration");

  function handleBuildOpsOpenChange(open: boolean) {
    const query = open ? "?provider=buildops" : "";

    router.push(`/account/integrations${query}`);
  }

  const pelicanSitesQuery = useQuery({
    queryKey: integrationsKeys.pelicanSites(
      String(user?.data?.accountId ?? ""),
    ),
    queryFn: () => IntegrationsService.getAllPelicanSitesForCurrentCorporate(),
  });

  const buildOpsConnectionQuery = useQuery({
    queryKey: integrationsKeys.buildopsConnection(),
    queryFn: () => IntegrationsService.getBuildOpsConnection(),
    enabled: isBuildOpsEnabled,
  });
  const isPelicanConnected = (pelicanSitesQuery.data?.length ?? 0) > 0;

  if (pelicanSitesQuery.isLoading) {
    return null;
  }

  return (
    <div className="rounded-xl border border-solid border-gray-200 bg-white px-7 py-8">
      <div className="mb-4 flex flex-col">
        <h4 className="m-0 text-xl font-medium text-gray-900">
          Third-Party Integrations
        </h4>
        <p className="m-0 text-sm text-gray-500">
          Connect external services to sync data with nClarity
        </p>
      </div>
      <div className="flex flex-col gap-2">
        <ConnectSection
          title="Pelican Thermostat Integration"
          desc="Connect to Pelican thermostat systems to sync temperature data and schedules"
          icon="🌡️"
          disabled={user?.data?.role !== "SuperAdmin"}
          handleClick={() =>
            router.push("/account/integrations/pelican?openConnect=true")
          }
          onManage={
            isPelicanConnected
              ? () => router.push("/account/integrations/pelican")
              : undefined
          }
        />
        {isBuildOpsEnabled ? (
          <Fragment>
            <ConnectSection
              title="BuildOps"
              desc="Field service management integration"
              handleClick={() => handleBuildOpsOpenChange(true)}
              icon={
                <Image
                  src={BuildOpsLogo}
                  alt="BuildOps Logo"
                  width={48}
                  height={48}
                  className="h-full w-full object-contain"
                />
              }
              onManage={
                buildOpsConnectionQuery.data?.status === "CONNECTED"
                  ? () =>
                      router.push("/account/integrations/buildOps/connection")
                  : undefined
              }
            />
            <BuildOpsConnection
              open={isBuildOpsOpen}
              onOpenChange={handleBuildOpsOpenChange}
            />
          </Fragment>
        ) : null}
        <ConnectPelicanModal />
      </div>
    </div>
  );
}
