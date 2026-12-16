"use client";

import clsx from "classnames";

import { useLayoutStore } from "@/core/stores/useLayoutStore";

export function ContentShell({ children }: { children: React.ReactNode }) {
  const { sidebarCollapsed } = useLayoutStore();

  return (
    <div
      className={clsx(
        "grid h-full grid-rows-[theme(spacing.16)_1fr] lg:transition-[padding] lg:duration-300",
        sidebarCollapsed ? "lg:pl-28" : "lg:pl-72",
      )}
    >
      {children}
    </div>
  );
}
