import React from "react";

import { BuildingSelectorSkeleton } from "./_core/components/building-selector-skeleton";

export default function Loading() {
  return (
    <div className="mt-4 flex flex-col space-y-6">
      <BuildingSelectorSkeleton />
    </div>
  );
}
