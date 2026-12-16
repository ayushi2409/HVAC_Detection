import "../../styles/main.css";
import type { Metadata } from "next";
import { Fragment } from "react";

import { Sidebar } from "../../features/sidebar/components";
import { ContentShell } from "../../features/sidebar/components/content-shell";
import { Topbar } from "../../features/topbar/components";

export const metadata: Metadata = {
  title: "nClarity Operations",
  description: "nClarity Operations",
};

export default function AuthorizedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Fragment>
      <Sidebar />
      <ContentShell>
        <Topbar />
        {/* <Breadcrumbs /> */}
        <main className="my-4 flex min-h-0 lg:my-6">
          <div className="flex min-h-0 flex-1 flex-col px-4 lg:px-6">
            {children}
          </div>
        </main>
      </ContentShell>
    </Fragment>
  );
}
