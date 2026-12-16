import React from "react";

import { BuildingDetailSkeleton } from "../_core/components/building-detail-skeleton";

export default function Loading() {
  return (
    <div className="mt-4 flex flex-col space-y-6">
      <BuildingDetailSkeleton />
    </div>
  );
}
