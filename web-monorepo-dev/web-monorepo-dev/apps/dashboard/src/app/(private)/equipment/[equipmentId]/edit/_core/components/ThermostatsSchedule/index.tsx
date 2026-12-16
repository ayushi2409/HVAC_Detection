"use client";

import { Button } from "@nclarity/ui";
import { Cog6ToothIcon } from "@heroicons/react/24/outline";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { useState } from "react";

import { integrationsKeys } from "@/app/(private)/account/_core/integrationsKeys";
import { IntegrationsService } from "@/app/(private)/account/_core/services";
import { useGetBuildingQuery } from "@/app/(private)/buildings/[buildingId]/_core/hooks/useGetBuildingQuery";
import useAuthenticationContext from "@/core/contexts/Authentication/useAuthenticationContext";
import { useFeatureFlag } from "@/core/hooks/useFeatureFlag";
import { useGetEquipmentByIdQuery } from "@/core/queries/equipment.queries";
import { useGetThermostatSchedule } from "./hooks/useThermostatSchedule";
import { useGetLinkedThermostats } from "./hooks/useThermostats";
import { ScheduleEntry } from "./scheduleEntry";
import { SiteEntry } from "./siteEntry";
import { ThermostatLinkingModal } from "./thermostatLinkingModal";

function calculateProgress(temp: number) {
  return Math.max(0, Math.min(100, ((temp - 50) / 40) * 100));
}

export function ThermostatsSchedule({ buildingId }: { buildingId: string }) {
  const { equipmentId } = useParams<{ equipmentId: string }>();
  const { user } = useAuthenticationContext();

  const thermostatIntegrationIsActive = useFeatureFlag(
    "thermostat_integration",
  );

  const [isModalOpen, setIsModalOpen] = useState(false);

  const buildingQuery = useGetBuildingQuery(buildingId);
  const equipmentQuery = useGetEquipmentByIdQuery(equipmentId);

  const pelicanIntegrationQuery = useQuery({
    queryKey: integrationsKeys.pelicanSites(
      String(user?.data?.accountId ?? ""),
    ),
    queryFn: () => {
      return IntegrationsService.getAllPelicanSitesForCurrentCorporate();
    },
  });

  const { linkedThermostatsQuery } = useGetLinkedThermostats({
    buildingId,
    isOpen: true,
  });

  const data = linkedThermostatsQuery.data;
  const thermostat = Array.isArray(data) ? data[0] : data;

  const { scheduleQuery } = useGetThermostatSchedule({
    equipmentId,
  });

  if (!thermostatIntegrationIsActive) return null;

  if (
    linkedThermostatsQuery.isLoading ||
    buildingQuery.isLoading ||
    pelicanIntegrationQuery.isLoading
  ) {
    return <div className="h-24 w-full animate-pulse rounded-md bg-gray-200" />;
  }

  const buildingHasPelicanAccount = pelicanIntegrationQuery.data?.some(
    (site) => site.buildingId === buildingId,
  );

  return (
    <div className="rounded-md border bg-white p-4 shadow-md">
      <h2 className="text-brand-500 mb-4 mt-0 text-2xl font-normal leading-5">
        Thermostat Integration
      </h2>
      {thermostat ? (
        <SiteEntry
          site={buildingQuery.data?.pelicanSites?.[0]?.name ?? ""}
          equipment={
            equipmentQuery.data?.profile?.data?.equipmentInfo?.System?.Name ??
            ""
          }
        >
          <div className="flex items-center justify-between bg-gray-200 px-6 py-4">
            <h2 className="text-xl font-medium">
              {thermostat?.name ?? `Thermostat ${thermostat?.serialNumber}`}
            </h2>
          </div>

          {scheduleQuery.isLoading
            ? Array.from({ length: 2 }).map((_, i) => (
                <div
                  key={i}
                  className="flex animate-pulse items-center justify-between border-b border-gray-200 px-6 py-4 last:border-0"
                >
                  <div className="flex flex-col gap-2">
                    <div className="h-5 w-32 rounded bg-gray-200" />
                    <div className="h-4 w-20 rounded bg-gray-100" />
                  </div>
                  <div className="flex items-center gap-8">
                    <div className="flex flex-col items-center gap-2">
                      <div className="h-4 w-16 rounded bg-gray-200" />
                      <div className="h-2 w-24 rounded bg-gray-200" />
                    </div>
                    <div className="flex flex-col items-center gap-2">
                      <div className="h-4 w-16 rounded bg-gray-200" />
                      <div className="h-2 w-24 rounded bg-gray-200" />
                    </div>
                    <div className="h-8 w-8 rounded-full bg-gray-200" />
                  </div>
                </div>
              ))
            : null}

          {scheduleQuery.data?.map((schedule, i) => (
            <ScheduleEntry
              key={`${schedule.serialNo}-${i}`}
              coolProgress={calculateProgress(schedule.coolSetting)}
              coolTemp={schedule.coolSetting}
              fanActive={schedule.fan === "On"}
              fanMode={schedule.fan}
              heatProgress={calculateProgress(schedule.heatSetting)}
              heatTemp={schedule.heatSetting}
              system={schedule.system}
              time={schedule.startTime}
            />
          ))}
        </SiteEntry>
      ) : null}

      {buildingHasPelicanAccount ? (
        <Button
          className="mt-4 w-full"
          variant="outlined"
          onClick={() => setIsModalOpen(true)}
        >
          Pelican Thermostat <Cog6ToothIcon className="ml-2 h-5 w-5" />
        </Button>
      ) : null}

      <ThermostatLinkingModal
        buildingId={buildingId}
        isThermostatLinkingModalOpen={isModalOpen}
        setIsThermostatLinkingModalOpen={setIsModalOpen}
      />
    </div>
  );
}
