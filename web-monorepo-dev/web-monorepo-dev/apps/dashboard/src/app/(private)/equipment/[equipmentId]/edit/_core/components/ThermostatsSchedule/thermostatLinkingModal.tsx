import {
  Appear,
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
} from "@nclarity/ui";
import { useQuery } from "@tanstack/react-query";

import { integrationsKeys } from "@/app/(private)/account/_core/integrationsKeys";
import { IntegrationsService } from "@/app/(private)/account/_core/services";
import { BuildingWithCustomerAndContact } from "@/app/(private)/buildings/_core/client";
import useAuthenticationContext from "@/core/contexts/Authentication/useAuthenticationContext";
import { NoPelicanConnectedState } from "./NoPelicanConnectedState";
import { useThermostatLinking } from "./hooks/useThermostatLinking";
import { ThermostatLinkingHeader } from "./linkingModalHeader";
import { ThermostatList } from "./thermostatsList";

export function ThermostatLinkingModal({
  isThermostatLinkingModalOpen,
  buildingId,
  setIsThermostatLinkingModalOpen,
}: {
  isThermostatLinkingModalOpen: boolean;
  buildingId: string;
  setIsThermostatLinkingModalOpen: (open: boolean) => void;
}) {
  const {
    selectedSerialNos,
    setSelectedSerialNos,
    search,
    setSearch,
    filteredThermostats,
    isLinking,
    handleLinkThermostats,
    building,
    isLoadingThermostats,
  } = useThermostatLinking({
    buildingId,
    isOpen: isThermostatLinkingModalOpen,
    onClose: () => setIsThermostatLinkingModalOpen(false),
  });

  const { user } = useAuthenticationContext();

  const pelicanIntegrationQuery = useQuery({
    queryKey: integrationsKeys.pelicanSites(
      String(user?.data?.accountId ?? ""),
    ),
    queryFn: () => {
      return IntegrationsService.getAllPelicanSitesForCurrentCorporate();
    },
    onSuccess: (data) => {
      if (data?.length === 0) {
        setSelectedSerialNos([]);
      }
    },
  });

  const pelicanSites = pelicanIntegrationQuery.data ?? [];

  const buildingHasPelicanAccount = pelicanSites.some(
    (site) => site.buildingId === buildingId,
  );

  const isLoading =
    pelicanIntegrationQuery.isLoading ||
    (buildingHasPelicanAccount && isLoadingThermostats);

  if (isLoading) {
    return <SkeletonLoader />;
  }

  if (!buildingHasPelicanAccount) {
    return (
      <NoPelicanConnectedState
        onClose={() => setIsThermostatLinkingModalOpen(false)}
      />
    );
  }

  return (
    <Dialog
      modal
      open={isThermostatLinkingModalOpen}
      onOpenChange={setIsThermostatLinkingModalOpen}
    >
      <Appear open={isThermostatLinkingModalOpen}>
        <DialogContent className="flex h-auto min-w-[800px] flex-col rounded-lg bg-white p-0">
          <ThermostatLinkingHeader
            search={search}
            onSearchChange={setSearch}
            onClose={() => setIsThermostatLinkingModalOpen(false)}
          />

          <div className="mx-6 flex max-h-[400px] flex-1 flex-col overflow-y-auto px-6 pb-4">
            <ThermostatList
              thermostats={filteredThermostats}
              search={search}
              building={building as BuildingWithCustomerAndContact}
              selectedSerialNos={selectedSerialNos}
              setSelectedSerialNos={setSelectedSerialNos}
            />
          </div>

          <DialogFooter className="shrink-0 border-t px-6 py-4">
            <Button
              className="bg-brand-700 hover:bg-brand-800 rounded-lg px-8 py-2 font-semibold text-white"
              disabled={isLinking}
              onClick={handleLinkThermostats}
            >
              Link Thermostat
            </Button>
          </DialogFooter>
        </DialogContent>
      </Appear>
    </Dialog>
  );
}

export function SkeletonLoader() {
  return (
    <div className="rounded-lg bg-white p-6">
      <div className="mb-6 flex animate-pulse justify-between">
        <div className="h-8 w-48 rounded bg-gray-300" />
        <div className="h-6 w-6 rounded bg-gray-300" />
      </div>
      <div className="mb-6 h-10 w-full animate-pulse rounded bg-gray-100" />
      <div className="space-y-4">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="flex animate-pulse items-center rounded-lg border border-gray-200 p-4"
          >
            <div className="h-6 w-6 shrink-0 rounded-full bg-gray-200" />
            <div className="ml-4 w-full">
              <div className="mb-2 flex items-center gap-2">
                <div className="h-4 w-32 rounded bg-gray-300" />
                <div className="h-4 w-12 rounded-full bg-gray-200" />
              </div>
              <div className="mb-1 h-3 w-48 rounded bg-gray-100" />
              <div className="h-2 w-20 rounded bg-gray-100" />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 flex animate-pulse justify-end">
        <div className="h-10 w-56 rounded bg-purple-200" />
      </div>
    </div>
  );
}
