import { BuildingIconFigma, IconButton } from "@nclarity/ui";
import { TrashIcon } from "@heroicons/react/24/outline";
import { LinkIcon } from "@heroicons/react/24/solid";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { IntegrationsService } from "@/app/(private)/account/_core/services";
import { useGetBuildingQuery } from "@/app/(private)/buildings/[buildingId]/_core/hooks/useGetBuildingQuery";
import { ConfirmationModal } from "./confirmationModal";

interface SiteItemProps {
  name: string;
  linkedTo?: string;
  pelicanSiteId: string;
}

export function SiteItem({ name, linkedTo, pelicanSiteId }: SiteItemProps) {
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const buildingQuery = useGetBuildingQuery(linkedTo ?? "");
  const thermostatsQuery = useQuery({
    queryKey: ["thermostats", pelicanSiteId],
    queryFn: () => IntegrationsService.getThermostatsBySite(pelicanSiteId),
    enabled: !!pelicanSiteId,
  });

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-solid border-gray-200 bg-white p-4">
      <div className="flex items-center">
        <BuildingIconFigma className="h-5 w-5 text-gray-400" />
        <div className="ml-3">
          <h6 className="m-0 text-sm font-medium text-gray-900">{name}</h6>
          {thermostatsQuery.isLoading ? (
            <div className="h-6 w-full animate-pulse rounded-lg bg-gray-100" />
          ) : (
            <p className="m-0 text-xs text-gray-500">
              {thermostatsQuery.data?.length} thermostats
            </p>
          )}
        </div>
        <IconButton
          variant="outlined"
          className="ml-auto text-red-500"
          onClick={() => setIsDeleteModalOpen(true)}
        >
          <TrashIcon className="h-5 w-5" />
        </IconButton>
      </div>

      {buildingQuery.isLoading ? (
        <div className="h-6 w-full animate-pulse rounded-lg bg-gray-100" />
      ) : (
        <div className="flex items-center gap-2 rounded-md border border-solid border-green-300 bg-green-50 px-4 py-2 text-sm text-green-700">
          <LinkIcon className="h-4 w-4" />
          <span>
            Linked to: <strong>{buildingQuery.data?.name}</strong>
          </span>
        </div>
      )}
      <ConfirmationModal
        open={isDeleteModalOpen}
        pelicanSiteId={pelicanSiteId}
        onOpenChange={setIsDeleteModalOpen}
      />
    </div>
  );
}
