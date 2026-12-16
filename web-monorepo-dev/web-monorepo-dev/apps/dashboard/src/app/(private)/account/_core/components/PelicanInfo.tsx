import { Badge, Button, toast } from "@nclarity/ui";
import {
  Cog6ToothIcon,
  PlusIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import { CheckIcon } from "@heroicons/react/24/solid";
import { useQueryClient } from "@tanstack/react-query";
import { DateTime } from "luxon";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import useAuthenticationContext from "@/core/contexts/Authentication/useAuthenticationContext";
import { useDeletePelicanCredentials } from "../hooks/useDeletePelicanCredentials";
import { integrationsKeys } from "../integrationsKeys";
import { PelicanSite } from "../services";
import { usePelicanSitesStore } from "../store";
import { AccountItem } from "./AccountItem";
import { SiteItem } from "./SiteItem";
import { StatItem } from "./StatItem";
import { ConfirmationModal } from "./confirmationModal";

interface PelicanInfoProps {
  sites: PelicanSite[];
}

export function PelicanInfo({ sites }: PelicanInfoProps) {
  const { setIsConnectPelicanModalOpen } = usePelicanSitesStore();
  const [isDisconnectAllModalOpen, setIsDisconnectAllModalOpen] =
    useState(false);
  const queryClient = useQueryClient();
  const router = useRouter();
  const { user } = useAuthenticationContext();

  const deletePelicanCredentialsMutation = useDeletePelicanCredentials();

  const stats = useMemo(() => {
    const accountCount = sites.length;
    const totalSites = sites.length;
    const linkedSites = sites.filter((s) => !!s.buildingId).length;
    const lastSyncDate = sites.length
      ? Math.max(...sites.map((s) => new Date(s.createdAt).getTime()))
      : null;

    return {
      accountCount,
      totalSites,
      linkedSites,
      lastSyncDate,
    };
  }, [sites]);

  const handleDisconnectAll = async () => {
    const sitesIds = sites.map((s) => s.id);

    const toastId = toast.loading("Disconnecting all accounts...");

    try {
      await Promise.all(
        sitesIds.map((id) => deletePelicanCredentialsMutation.mutateAsync(id)),
      );

      queryClient.invalidateQueries({
        queryKey: integrationsKeys.pelicanSites(
          String(user?.data?.accountId ?? ""),
        ),
      });

      queryClient.invalidateQueries({
        queryKey: integrationsKeys.thermostats(String(user?.data?.id ?? "")),
      });

      queryClient.invalidateQueries({
        queryKey: ["linked-thermostats"],
      });

      toast.success("All Pelican accounts disconnected", { id: toastId });

      router.push("/account/integrations");
    } catch (error) {
      toast.error("Failed to disconnect some accounts. Please try again.", {
        id: toastId,
      });
    }
  };

  return (
    <div className="flex flex-col gap-6 rounded-lg border border-solid border-gray-200 bg-white p-6">
      <header className="flex items-center justify-between border-0 border-b border-solid border-gray-200 pb-4">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gray-100 text-2xl">
            🌡️
          </div>
          <div>
            <h6 className="m-0 text-lg font-medium text-gray-900">
              Pelican Thermostat Integration
            </h6>
            <p className="m-0 text-sm text-gray-500">
              Connect to Pelican thermostat systems to sync temperature data and
              schedules
            </p>
          </div>
        </div>
        <Badge className="rounded-xl bg-lime-500 px-2 text-white" color="green">
          <CheckIcon className="h-4 w-4" /> Active
        </Badge>
      </header>

      <section className="flex flex-col gap-4">
        <p className="m-0 text-sm text-gray-500">
          Last Sync:{" "}
          {stats.lastSyncDate
            ? DateTime.fromMillis(stats.lastSyncDate).toFormat(
                "yyyy-MM-dd HH:mm:ss",
              )
            : "N/A"}
        </p>
        <div className="flex items-center gap-4">
          <StatItem label="Connected Accounts" value={stats.accountCount} />
          <StatItem label="Total Sites" value={stats.totalSites} />
          <StatItem label="Linked Sites" value={stats.linkedSites} />
        </div>
      </section>

      <div className="flex items-center gap-3">
        <Button onClick={() => setIsConnectPelicanModalOpen(true)}>
          <PlusIcon className="h-4 w-4" /> Add Account
        </Button>
        <Button variant="outlined">
          <Cog6ToothIcon className="h-4 w-4" /> Manage
        </Button>
        <Button
          variant="outlined"
          color="danger"
          className="ml-auto"
          onClick={() => setIsDisconnectAllModalOpen(true)}
        >
          <TrashIcon className="h-4 w-4" /> Disconnect All
        </Button>
      </div>

      <section className="flex flex-col gap-4">
        <h4 className="m-0 text-lg font-semibold text-gray-900">
          Connected Accounts ({stats.accountCount})
        </h4>

        {sites.map((site) => (
          <AccountItem
            key={site.id}
            name={site.name || "Pelican Account"}
            sitesCount={1}
            linkedSitesCount={site.buildingId ? 1 : 0}
          >
            <SiteItem
              name={site.name || "Unnamed Site"}
              pelicanSiteId={site.id}
              linkedTo={site.buildingId}
            />
          </AccountItem>
        ))}
      </section>

      <ConfirmationModal
        open={isDisconnectAllModalOpen}
        title="Disconnect All Accounts"
        description="Are you sure you want to disconnect all Pelican accounts? This action cannot be undone."
        onConfirm={handleDisconnectAll}
        onOpenChange={setIsDisconnectAllModalOpen}
      />
    </div>
  );
}
