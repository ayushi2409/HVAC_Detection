import { LogoIcon, SidebarToggleIcon } from "@nclarity/ui";
import clsx from "classnames";
import { Fragment } from "react";

import {
  EXPLORE_PAGES,
  MANAGE_PAGES,
  TOOLS_PAGES,
} from "@/core/permissions/permissions";
import { layoutStore } from "@/core/stores/layout";
import { useLayoutStore } from "@/core/stores/useLayoutStore";
import { MenuItem } from "./item";

export function SidebarContent({ isMobile = false }: { isMobile?: boolean }) {
  const { sidebarCollapsed } = useLayoutStore();
  const collapsed = isMobile ? false : sidebarCollapsed;

  const toggleSidebarCollapsed = () =>
    layoutStore.setState((oldState) => ({
      ...oldState,
      sidebarCollapsed: !oldState.sidebarCollapsed,
    }));

  return (
    <Fragment>
      <div className="-mx-6 flex h-12 shrink-0 items-center justify-between pt-6">
        {collapsed ? null : (
          <LogoIcon
            viewBox="0 0 200 25"
            transform="scale(0.68) translate(35)"
            className="h-8 w-[200px]"
          />
        )}
        {!isMobile ? (
          <button
            type="button"
            className={clsx(
              "flex h-8 w-8 shrink-0 items-center justify-center rounded-md border-0 bg-transparent text-gray-500 transition-colors hover:cursor-pointer hover:bg-gray-100 hover:text-gray-700",
              collapsed && "mx-auto",
            )}
            onClick={toggleSidebarCollapsed}
          >
            <SidebarToggleIcon className="h-5 w-5" />
          </button>
        ) : null}
      </div>
      <nav className="flex-1 border-x-0 border-b border-t border-solid border-y-gray-200 ">
        <div className="flex w-full flex-1 flex-col">
          <p className="mb-2 mt-6 px-3 text-sm font-bold text-gray-500">
            Manage
          </p>
          <ul className="-mx-1 flex flex-1 list-none flex-col space-y-1 p-0">
            {MANAGE_PAGES.map((item) => (
              <MenuItem key={item.id} item={item} collapsed={collapsed} />
            ))}
          </ul>
        </div>
        <div className="flex w-full flex-1 flex-col">
          <p className="my-2 px-3 text-sm font-bold text-gray-500">Explore</p>
          <ul className="-mx-1 flex flex-1 list-none flex-col space-y-1 p-0">
            {EXPLORE_PAGES.map((item) => (
              <MenuItem key={item.id} item={item} collapsed={collapsed} />
            ))}
          </ul>
        </div>
        <div className="flex w-full flex-1 flex-col">
          <p className="my-2 px-3 text-sm font-bold text-gray-500">Tools</p>
          <ul className="-mx-1 flex flex-1 list-none flex-col space-y-1 p-0">
            {TOOLS_PAGES.map((item) => (
              <MenuItem key={item.id} item={item} collapsed={collapsed} />
            ))}
          </ul>
        </div>
      </nav>
    </Fragment>
  );
}
