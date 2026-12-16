"use client";

import { usePathname } from "next/navigation";
import React from "react";

import ToggleHeader from "@/app/(private)/account/_core/components/ToggleHeader";

export default function AccountSettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isPelicanDetailPage = pathname.startsWith(
    "/account/integrations/pelican",
  );

  return (
    <div className="space-y-8">
      {isPelicanDetailPage ? null : (
        <React.Fragment>
          <h1 className="mb-5 mt-0 text-2xl">Account Settings</h1>
          <ToggleHeader />
        </React.Fragment>
      )}
      {children}
    </div>
  );
}
