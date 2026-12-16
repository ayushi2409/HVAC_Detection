/* eslint-disable import/no-unresolved */
"use client";

import { SearchIcon, TextField } from "@nclarity/ui";
import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

import { integrationsKeys } from "@/app/(private)/account/_core/integrationsKeys";
import { IntegrationsService } from "@/app/(private)/account/_core/services";
import BuildingsService from "@/app/(private)/buildings/_core/client";
import { buildingsQueryKeys } from "@/app/(private)/buildings/_core/queryKeys";
import sleepingIcon from "@/assets/sleeping.svg";
import { BuildingCard } from "./building-card";
import { BuildingSelectorSkeleton } from "./building-selector-skeleton";

const JOBS_WARMING_POLL_INTERVAL_MS = 3000;

export function BuildingSelectorList() {
  const [search, setSearch] = useState("");
  const router = useRouter();
  const hasFiredJobsRefresh = useRef(false);

  const buildings = useQuery({
    queryKey: buildingsQueryKeys.list,
    queryFn: () => BuildingsService.getAllBuildings(),
  });

  const { data: siteMappings } = useQuery({
    queryKey: integrationsKeys.buildopsSiteMappings(),
    queryFn: () => IntegrationsService.getBuildOpsSiteMappings(),
  });

  const { data: openJobsCountsResult, isLoading: isOpenJobsCountsLoading } =
    useQuery({
      queryKey: integrationsKeys.buildopsOpenJobsCount(),
      queryFn: () => IntegrationsService.getBuildOpsOpenJobsCount(),
      refetchInterval: (data) =>
        data?.status === "WARMING" ? JOBS_WARMING_POLL_INTERVAL_MS : false,
    });
  const isOpenJobsCountPending =
    isOpenJobsCountsLoading || openJobsCountsResult?.status === "WARMING";
  const openJobsCounts =
    openJobsCountsResult?.status === "OK" ? openJobsCountsResult.data : [];

  const { data: buildOpsConnection } = useQuery({
    queryKey: integrationsKeys.buildopsConnection(),
    queryFn: () => IntegrationsService.getBuildOpsConnection(),
  });

  useEffect(() => {
    if (
      buildOpsConnection?.status === "CONNECTED" &&
      !hasFiredJobsRefresh.current
    ) {
      hasFiredJobsRefresh.current = true;
      void IntegrationsService.refreshBuildOpsJobs();
    }
  }, [buildOpsConnection?.status]);

  const filteredBuildings = useMemo(() => {
    if (buildings.data === undefined) {
      return undefined;
    }

    return buildings.data.filter((b) =>
      b.name.toLowerCase().includes(search.toLowerCase()),
    );
  }, [buildings.data, search]);

  if (buildings.isLoading) {
    return <BuildingSelectorSkeleton />;
  }

  const handleSelect = (id: string) => {
    router.push(`/virtual-pm/${id}`);
  };

  const handleMapEquipment = (id: string) => {
    router.push(
      `/account/integrations/buildOps/buildings/${id}?returnTo=/virtual-pm`,
    );
  };

  return (
    <div className="flex flex-col space-y-6">
      <div className="flex flex-col justify-between space-y-4 sm:flex-row sm:items-center sm:space-y-0">
        <h1 className="text-xl font-bold text-gray-900">
          Select a Building to Start Virtual PM
        </h1>
        <TextField
          placeholder="Search Buildings"
          value={search}
          className="w-full sm:w-80"
          inputClassName="bg-white"
          icon={<SearchIcon className="h-4 w-4 text-gray-400" />}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="flex flex-col space-y-2">
        {(filteredBuildings?.length ?? 0) > 0 ? (
          filteredBuildings?.map((building) => {
            const mappingData = siteMappings?.find(
              (m) => m.building.id === building.id,
            );
            const openJobsCount: number | "WARMING" = isOpenJobsCountPending
              ? "WARMING"
              : openJobsCounts.find((c) => c.buildingId === building.id)
                  ?.openJobsCount ?? 0;

            return (
              <BuildingCard
                key={building.id}
                building={building}
                mappingData={mappingData}
                equipmentCount={building.equipment.length}
                openJobsCount={openJobsCount}
                onSelect={() => handleSelect(building.id)}
                onMap={() => handleMapEquipment(building.id)}
              />
            );
          })
        ) : (
          <div className="flex flex-col items-center justify-center gap-4 py-20">
            <Image
              src={sleepingIcon}
              alt=""
              role="presentation"
              width={80}
              height={80}
            />
            <p className="m-0 text-center text-base text-gray-700">
              No results found for <strong>&ldquo;{search}&rdquo;</strong>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
