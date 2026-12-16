"use client";

import { Fragment } from "react";

import { useTelemetryExports } from "../hooks/useTelemetryExports";
import { ExportRequestItem } from "./ExportRequestItem";
import { LoadingExportsSkeleton } from "./LoadingExportsSkeleton";

export function TelemetryExports() {
  const { telemetryExportsQuery } = useTelemetryExports();

  if (telemetryExportsQuery.isLoading) {
    return <LoadingExportsSkeleton />;
  }

  if (telemetryExportsQuery.data?.length === 0 || !telemetryExportsQuery.data) {
    return (
      <div className="-mx-2 my-4 rounded-md bg-white p-4 shadow-md">
        <p className="mt-4 text-gray-700">No requests in the last 30 days</p>
      </div>
    );
  }

  return (
    <ul className="divide-x-0 divide-y divide-solid divide-gray-200 rounded-md bg-white px-0 shadow-md">
      {telemetryExportsQuery.data?.map((item) => (
        <Fragment key={item.id}>
          <ExportRequestItem item={item} />
        </Fragment>
      ))}
    </ul>
  );
}
