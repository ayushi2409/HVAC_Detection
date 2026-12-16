import { Fragment } from "react";

import SsrAccountsService from "@/app/(authorized)/accounts/_core/service.ssr";
import { BuildingFilter, CorporationFilter } from "./_core/components/filters";
import { DevicesAuditTable } from "./_core/components/table";

export const metadata = {
  title: "Devices Audit - nClarity Operations",
  description: "Devices Audit",
};

export default async function DevicesAuditPage() {
  const corporations = await SsrAccountsService.getAllCorporations();

  return (
    <Fragment>
      <h1 className="m-0 text-5xl font-bold text-black/80">Devices Audit</h1>
      <p>
        The devices audit page is where you can view the latest data points for
        all devices within the last 24 hours. Select a corporation to begin
        viewing device data. This approach improves performance by loading only
        the relevant data.
      </p>
      <div className="mb-6 mt-4 flex flex-col space-y-4 md:flex-row md:space-x-4 md:space-y-0">
        <CorporationFilter corporations={corporations} />
        <BuildingFilter />
      </div>
      <DevicesAuditTable />
    </Fragment>
  );
}
