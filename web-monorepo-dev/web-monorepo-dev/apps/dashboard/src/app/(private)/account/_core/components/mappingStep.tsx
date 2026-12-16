import { Button, DialogFooter } from "@nclarity/ui";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { useConnectPelicanAccount } from "@/app/(private)/account/_core/hooks/useConnectPelicanAccount";
import { useDeletePelicanCredentials } from "@/app/(private)/account/_core/hooks/useDeletePelicanCredentials";
import { integrationsKeys } from "@/app/(private)/account/_core/integrationsKeys";
import { IntegrationsService } from "@/app/(private)/account/_core/services";
import { usePelicanSitesStore } from "@/app/(private)/account/_core/store";
import BuildingsService from "@/app/(private)/buildings/_core/client";
import useAuthenticationContext from "@/core/contexts/Authentication/useAuthenticationContext";
import { MultiSiteMapping } from "./multiSiteMapping";
import { SingleSiteMapping } from "./singleSiteMapping";

export function MappingStep({ setStep }: { setStep: (step: string) => void }) {
  const router = useRouter();
  const buildingsQuery = useQuery({
    queryKey: ["buildings"],
    queryFn: BuildingsService.getAllBuildings,
  });

  const { user } = useAuthenticationContext();

  const existingSitesQuery = useQuery({
    queryKey: integrationsKeys.pelicanSites(
      String(user?.data?.accountId ?? ""),
    ),
    queryFn: IntegrationsService.getAllPelicanSitesForCurrentCorporate,
  });

  const { setIsConnectPelicanModalOpen, setSites, setIntegrationId } =
    usePelicanSitesStore();
  const deletePelicanCredentialsMutation = useDeletePelicanCredentials();

  const { sites, linkMutation, onSubmitLink, integrationId } =
    useConnectPelicanAccount();

  const [selectedBuildingId, setSelectedBuildingId] = useState<string>("");
  const [multiSiteSelections, setMultiSiteSelections] = useState<
    Record<string, string>
  >({});

  const existingSitesMap: Record<string, string> = {};

  if (existingSitesQuery.data) {
    existingSitesQuery.data.forEach((site) => {
      if (site.name && site.buildingId) {
        existingSitesMap[site.name] = site.buildingId;
      }
    });
  }

  if (!buildingsQuery.data || existingSitesQuery.isLoading) {
    return (
      <div className="rounded-xl border border-solid border-gray-200 p-3">
        <div className="mb-3 flex items-start justify-between gap-4">
          <div className="flex gap-4">
            <div className="h-12 w-12 animate-pulse rounded-full bg-gray-200" />
            <div className="flex flex-col gap-2">
              <div className="h-4 w-32 animate-pulse rounded bg-gray-200" />
              <div className="h-3 w-24 animate-pulse rounded bg-gray-200" />
            </div>
          </div>
        </div>
        <div className="h-10 w-full animate-pulse rounded-md bg-gray-200" />
      </div>
    );
  }

  const isSingleSite = sites.length === 1;
  const singleSite = sites[0];

  const handleMultiSubmit = () => {
    const getSiteKey = (site: (typeof sites)[0]) => site.id || site.name;

    const links = sites
      .map((site) => {
        const key = getSiteKey(site);

        const existingBuildingId = existingSitesMap[site.name];
        const buildingId = existingBuildingId || multiSiteSelections[key];

        if (!buildingId) return null;

        const pelicanSiteId = site.pelicanSiteId || site.id;

        return {
          pelicanSiteId: pelicanSiteId || undefined,
          buildingId,
          domain: site.domain || "",
          name: site.name || "",
        };
      })
      .filter((l): l is NonNullable<typeof l> => !!l);

    if (links.length > 0) {
      onSubmitLink(links);
    }
  };

  const allSitesConnected = sites.every(
    (site) => !!existingSitesMap[site.name],
  );

  const isSubmitDisabled = isSingleSite
    ? !selectedBuildingId || !!existingSitesMap[singleSite.name]
    : allSitesConnected ||
      sites.some((site) => {
        if (existingSitesMap[site.name]) return false;

        const key = site.id || site.name;

        return !multiSiteSelections[key];
      });

  const isLoading = linkMutation.isLoading || existingSitesQuery.isLoading;

  return (
    <div className="flex flex-col gap-2">
      {isSingleSite ? (
        <SingleSiteMapping
          site={singleSite}
          buildings={buildingsQuery.data}
          buildingId={selectedBuildingId}
          isLoading={isLoading}
          existingBuildingId={existingSitesMap[singleSite.name]}
          onBuildingChange={setSelectedBuildingId}
        />
      ) : (
        <MultiSiteMapping
          sites={sites}
          buildings={buildingsQuery.data}
          isLoading={isLoading}
          selectedBuildings={multiSiteSelections}
          existingSitesMap={existingSitesMap}
          onBuildingChange={(key, val) =>
            setMultiSiteSelections((prev) => ({ ...prev, [key]: val }))
          }
        />
      )}

      <DialogFooter>
        <Button
          variant="outlined"
          onClick={() => {
            if (integrationId) {
              deletePelicanCredentialsMutation.mutate(integrationId);
              setIsConnectPelicanModalOpen(false);
              setSites([]);
              setIntegrationId(null);
              setStep("credentials");
            }
            router.push("/account/integrations");

            setIsConnectPelicanModalOpen(false);
            setStep("credentials");
          }}
        >
          Cancel
        </Button>

        <Button
          isLoading={isLoading}
          disabled={isSubmitDisabled}
          onClick={() => {
            if (isSingleSite) {
              const pelicanSiteId = singleSite.pelicanSiteId || singleSite.id;
              const existingBuildingId = existingSitesMap[singleSite.name];
              const finalBuildingId = existingBuildingId || selectedBuildingId;

              onSubmitLink([
                {
                  pelicanSiteId: pelicanSiteId || undefined,
                  buildingId: finalBuildingId,
                  domain: singleSite.domain || "",
                  name: singleSite.name || "",
                },
              ]);
            } else {
              handleMultiSubmit();
            }
          }}
        >
          Done
        </Button>
      </DialogFooter>
    </div>
  );
}
