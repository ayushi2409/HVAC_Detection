"use client";

import { Button } from "@nclarity/ui";
import { ChevronLeftIcon } from "@heroicons/react/24/outline";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";

import { PelicanInfo } from "@/app/(private)/account/_core/components/PelicanInfo";
import { ConnectPelicanModal } from "@/app/(private)/account/_core/components/connectPelicanModal";
import { integrationsKeys } from "@/app/(private)/account/_core/integrationsKeys";
import { IntegrationsService } from "@/app/(private)/account/_core/services";
import { usePelicanSitesStore } from "@/app/(private)/account/_core/store";
import useAuthenticationContext from "@/core/contexts/Authentication/useAuthenticationContext";

export default function PelicanIntegrationPage() {
  const { setIsConnectPelicanModalOpen } = usePelicanSitesStore();

  const { user } = useAuthenticationContext();
  const router = useRouter();

  const pelicanSitesQuery = useQuery({
    queryKey: integrationsKeys.pelicanSites(
      String(user?.data?.accountId ?? ""),
    ),
    queryFn: () => IntegrationsService.getAllPelicanSitesForCurrentCorporate(),
  });

  const searchParams = useSearchParams();

  useEffect(() => {
    if (searchParams.get("openConnect") === "true") {
      setIsConnectPelicanModalOpen(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  if (pelicanSitesQuery.isLoading) {
    return <div className="h-24 w-full animate-pulse rounded-lg bg-gray-100" />;
  }

  const sites = pelicanSitesQuery.data ?? [];

  return (
    <div className="flex flex-col gap-5">
      <header className="flex items-center gap-3">
        <Button
          type="button"
          variant="secondary"
          size="medium"
          aria-label="Go back"
          className="!rounded-lg !px-3"
          onClick={() => router.push("/account/integrations")}
        >
          <ChevronLeftIcon className="h-5 w-5 text-gray-700" />
        </Button>
        <div className="flex flex-1 flex-col">
          <nav aria-label="Breadcrumb">
            <ol className="m-0 flex list-none items-center gap-1.5 p-0 text-xs text-gray-500">
              <li>
                <Link
                  href="/"
                  className="text-gray-500 no-underline hover:text-gray-700"
                >
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link
                  href="/account/general"
                  className="text-gray-500 no-underline hover:text-gray-700"
                >
                  Settings
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link
                  href="/account/integrations"
                  className="text-gray-500 no-underline hover:text-gray-700"
                >
                  Integrations
                </Link>
              </li>
            </ol>
          </nav>
          <h1 className="m-0 text-xl font-semibold text-gray-900">Pelican</h1>
        </div>
      </header>
      <PelicanInfo sites={sites} />
      <ConnectPelicanModal />
    </div>
  );
}
