"use client";

import { Button, Tabs, TabsList, TabsTrigger } from "@nclarity/ui";
import { ChevronLeftIcon } from "@heroicons/react/24/outline";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useEffect, useRef } from "react";

import { useBuildOpsTabActions } from "@/app/(private)/account/(build-ops)/integrations/buildOps/_core/store/use-buildops-tab-actions";
import { integrationsKeys } from "@/app/(private)/account/_core/integrationsKeys";
import { IntegrationsService } from "@/app/(private)/account/_core/services";

export default function BuildOpsManagementLayout(props: {
  children: ReactNode;
}) {
  const { children } = props;
  const pathname = usePathname();
  const router = useRouter();
  const tabActions = useBuildOpsTabActions((s) => s.node);
  const titleSuffix = useBuildOpsTabActions((s) => s.titleSuffix);
  const isDetailPage = /\/buildings\/[^/]+/.test(pathname);

  // A visit to this page signals intent to map, re-map, or review mappings
  // — refresh both cached catalogs in the background so they're current by
  // the time the user reaches the picker (FR-022). Fire-and-forget, once
  // per mount, and only for a connected integration.
  const { data: buildOpsConnection } = useQuery({
    queryKey: integrationsKeys.buildopsConnection(),
    queryFn: () => IntegrationsService.getBuildOpsConnection(),
  });
  const hasFiredCatalogRefresh = useRef(false);

  useEffect(() => {
    if (
      buildOpsConnection?.status === "CONNECTED" &&
      !hasFiredCatalogRefresh.current
    ) {
      hasFiredCatalogRefresh.current = true;
      void IntegrationsService.refreshBuildOpsCatalog();
    }
  }, [buildOpsConnection?.status]);

  const activeTab = (() => {
    if (pathname.includes("/buildings")) return "buildings";
    if (pathname.includes("/logs")) return "logs";

    return "connection";
  })();

  return (
    <div className="flex flex-col gap-5">
      <header className="flex items-center gap-3">
        <Button
          type="button"
          variant="secondary"
          size="medium"
          aria-label="Go back"
          className="!rounded-lg !px-3"
          onClick={() => router.back()}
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
          <h1 className="m-0 text-xl font-semibold text-gray-900">
            BuildOps
            {titleSuffix ? (
              <span className="font-normal text-gray-500">
                {" / "}
                <span className="font-semibold text-gray-900">
                  {titleSuffix}
                </span>
              </span>
            ) : null}
          </h1>
        </div>
        {isDetailPage && tabActions ? (
          <div className="flex items-center gap-2">{tabActions}</div>
        ) : null}
      </header>
      <Tabs
        value={activeTab}
        onValueChange={(val) =>
          router.push(`/account/integrations/buildOps/${val}`)
        }
      >
        {!isDetailPage ? (
          <div className="mb-4 flex items-center justify-between gap-4">
            <TabsList className="*:h-10">
              <TabsTrigger
                value="connection"
                className="data-[state=active]:border-b-2 data-[state=active]:bg-purple-100 data-[state=active]:text-gray-900"
              >
                Connection
              </TabsTrigger>
              <TabsTrigger
                value="buildings"
                className="data-[state=active]:border-b-2 data-[state=active]:bg-purple-100 data-[state=active]:text-gray-900"
              >
                Buildings
              </TabsTrigger>
              <TabsTrigger
                value="logs"
                className="data-[state=active]:border-b-2 data-[state=active]:bg-purple-100 data-[state=active]:text-gray-900"
              >
                Logs
              </TabsTrigger>
            </TabsList>
            <div className="flex items-center gap-2">{tabActions}</div>
          </div>
        ) : null}

        <div className="rounded-xl border border-gray-200 bg-white">
          {children}
        </div>
      </Tabs>
    </div>
  );
}
