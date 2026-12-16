"use client";

import { LogoIcon as MainLogo, SidebarToggleIcon } from "@nclarity/ui";
import { ChevronRightIcon } from "@heroicons/react/24/outline";
import clsx from "classnames";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { Fragment } from "react";

import { useLayoutStore } from "@/app/(private)/_core/stores/layout";
import { useFeatureFlag } from "@/core/hooks/useFeatureFlag";
import { NAVIGATION_ITEMS } from "@/core/permissions/permissions";

export function SidebarContent({ isMobile = false }: { isMobile?: boolean }) {
  const isCBMEnabled = useFeatureFlag("cbm_insights_enablement", false);
  const isVPMEnabled = useFeatureFlag("virtual_pm_enablement", false);
  const isActiveInsightsEnabled = useFeatureFlag(
    "active_insights_enablement",
    false,
  );
  const isJobsTasksEnabled = useFeatureFlag("jobs_tasks_enablement", false);
  const sidebarCollapsedStore = useLayoutStore(
    (state) => state.sidebarCollapsed,
  );
  const toggleSidebarCollapsed = useLayoutStore(
    (state) => state.toggleSidebarCollapsed,
  );
  const sidebarCollapsed = isMobile ? false : sidebarCollapsedStore;

  return (
    <Fragment>
      {/* Logo + collapse toggle */}
      <div className="flex h-16 shrink-0 items-center justify-between px-4">
        {sidebarCollapsed ? null : (
          <MainLogo
            viewBox="0 0 130 40"
            transform="scale(0.55) translate(20 16)"
            className="fill-brand-500 h-8 w-[200px]"
          />
        )}
        {!isMobile ? (
          <button
            type="button"
            className={clsx(
              "flex h-8 w-8 shrink-0 items-center justify-center rounded-md border-0 bg-transparent text-gray-500 transition-colors hover:cursor-pointer hover:bg-gray-100 hover:text-gray-700",
              sidebarCollapsed && "mx-auto",
            )}
            onClick={toggleSidebarCollapsed}
          >
            <SidebarToggleIcon className="h-5 w-5" />
          </button>
        ) : null}
      </div>

      {/* Nav */}
      <nav className="flex flex-1 flex-col border-x-0 border-b border-t border-solid border-y-gray-200">
        <ul className="flex flex-1 list-none flex-col space-y-1 p-0 text-black">
          {NAVIGATION_ITEMS.map((item) => {
            // eslint-disable-next-line react-hooks/rules-of-hooks
            const pathname = usePathname();
            const isCurrent = (item.matchRoutes ?? [item.route]).some((route) =>
              pathname.includes(route),
            );

            if (item.id === "CBM-Insights" && !isCBMEnabled) return null;
            if (item.id === "Virtual-PM" && !isVPMEnabled) return null;
            if (item.id === "Active-Insights" && !isActiveInsightsEnabled)
              return null;
            if (item.id === "Jobs-Tasks" && !isJobsTasksEnabled) return null;

            return (
              <li key={item.id}>
                <Link
                  data-active={isCurrent ? "active" : undefined}
                  href={item.route}
                  aria-selected={isCurrent}
                  title={sidebarCollapsed ? item.title : undefined}
                  className={clsx(
                    isCurrent
                      ? "bg-brand-500 text-white"
                      : "hover:text-brand-600 text-black hover:bg-gray-50",
                    "group flex items-center gap-x-3 px-4 py-2 text-base leading-6 no-underline",
                    sidebarCollapsed
                      ? "justify-center px-0"
                      : "justify-between px-4",
                  )}
                >
                  <span className="flex items-center">
                    <item.Icon
                      aria-hidden="true"
                      className={clsx(
                        isCurrent
                          ? "fill-white"
                          : "group-hover:fill-brand-500 fill-black/70 text-black/70",
                        "h-6 w-6 shrink-0",
                        sidebarCollapsed ? "mr-0" : "mr-6",
                      )}
                    />
                    {sidebarCollapsed ? null : (
                      <React.Fragment>
                        {item.title}
                        {item.isBeta ? (
                          <span
                            className={clsx(
                              isCurrent
                                ? "text-brand bg-white"
                                : "bg-brand-500 text-white",
                              "ml-2 rounded-md px-2 py-1 text-xs font-bold uppercase",
                            )}
                          >
                            Beta
                          </span>
                        ) : null}
                      </React.Fragment>
                    )}
                  </span>
                  {sidebarCollapsed ? null : (
                    <ChevronRightIcon
                      aria-hidden="true"
                      strokeWidth={2}
                      className={clsx(
                        isCurrent
                          ? "text-white"
                          : "group-hover:text-brand-600 text-black/70",
                        "h-4 w-4 shrink-0 font-semibold",
                      )}
                    />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </Fragment>
  );
}
