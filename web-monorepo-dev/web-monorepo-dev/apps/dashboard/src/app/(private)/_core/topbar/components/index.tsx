"use client";

import { SidebarToggleIcon } from "@nclarity/ui";

import { useLayoutStore } from "@/app/(private)/_core/stores/layout";
import { UserMenu } from "@/app/(private)/_core/topbar/components/userMenu";
import { GetMeResponseData } from "@/core/services/auth.service";

export function Topbar({ user }: { user: GetMeResponseData }) {
  const setSidebarOpen = useLayoutStore((state) => state.toggleSidebar);

  return (
    <div className="bg-brand-500 flex h-16 shrink-0 items-center justify-between gap-x-4 px-4 shadow-md sm:gap-x-6 sm:px-6 lg:px-8">
      <button
        type="button"
        className="hover:bg-brand-700 -m-2.5 rounded-sm border-0 bg-transparent p-2.5 text-white transition-colors hover:cursor-pointer lg:hidden"
        onClick={setSidebarOpen}
      >
        <span className="sr-only">Open sidebar</span>
        <SidebarToggleIcon className="h-6 w-6 text-white" aria-hidden="true" />
      </button>
      <div className="flex flex-1 justify-end gap-x-2 self-stretch lg:gap-x-6">
        <div className="relative flex items-center gap-x-2">
          <UserMenu user={user} />
        </div>
      </div>
    </div>
  );
}
