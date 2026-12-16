"use client";

import { usePathname } from "next/navigation";

import { GetMeResponseData } from "@/core/services/auth.service";
import { PrivateLayoutContent } from "../../private";
import { isJobsTasksListRoute } from "./jobs-tasks-route-matchers";

export function AppMain({
  user,
  children,
}: {
  user: GetMeResponseData;
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  if (isJobsTasksListRoute(pathname)) {
    return (
      <main className="flex min-h-0 flex-1 flex-col overflow-hidden px-4 py-4 sm:px-6 lg:px-8">
        <PrivateLayoutContent user={user}>{children}</PrivateLayoutContent>
      </main>
    );
  }

  return (
    <main className="flex-1 overflow-y-auto">
      <div className="px-4 py-4 sm:px-6 lg:px-8">
        <PrivateLayoutContent user={user}>{children}</PrivateLayoutContent>
      </div>
    </main>
  );
}
