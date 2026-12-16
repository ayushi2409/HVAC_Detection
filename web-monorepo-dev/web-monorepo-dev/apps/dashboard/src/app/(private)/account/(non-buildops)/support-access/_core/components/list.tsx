"use client";

import { AgTable } from "@nclarity/ui";
import { useQuery } from "@tanstack/react-query";
import React, { useMemo } from "react";

import Loader from "@/components/loader/Loader";
import { supportAccessKeys } from "@/core/factories/queryKeys.factory";
import { SupportAccessService } from "../service.client";
import { getSupportAccessColumns } from "./columns";

function NoAccessRecords() {
  return (
    <span className="text-gray-500">
      No support access has been recorded for this account.
    </span>
  );
}

export default function SupportAccessFeature() {
  const recordsQuery = useQuery({
    queryKey: supportAccessKeys.list,
    queryFn: () => SupportAccessService.getAccessRecords(),
    staleTime: 60_000,
    refetchOnWindowFocus: false,
  });

  const columnDefs = useMemo(() => getSupportAccessColumns(), []);

  return (
    <div className="space-y-4">
      <section className="rounded-md border border-gray-200 bg-white p-4 shadow-sm">
        <h2 className="m-0 text-lg font-semibold text-black/80">
          Support access transparency
        </h2>
        <p className="m-0 mt-1 text-sm text-gray-600">
          nClarity support can only access this account through named,
          time-limited sessions. Every access is recorded below — who accessed
          the account, when, why, and for how long.
        </p>
      </section>

      {recordsQuery.isLoading ? <Loader /> : null}
      {recordsQuery.isSuccess ? (
        <AgTable
          data-cy="support-access-table"
          rowData={recordsQuery.data}
          loading={recordsQuery.isLoading}
          tableKey="support-access-log"
          columnDefs={columnDefs}
          noDataElement={NoAccessRecords}
        />
      ) : null}
    </div>
  );
}
