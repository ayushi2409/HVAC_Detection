"use client";

import { useTrainingDataCountQuery } from "../hooks/useTrainingDataCountQuery";

export function TrainingLogsSummary() {
  const trainingDataCountQuery = useTrainingDataCountQuery();
  const counts = trainingDataCountQuery.data;

  if (!counts) {
    return null;
  }

  return (
    <div className="border-brand-500 flex shrink-0 items-stretch rounded-md border border-solid bg-white">
      <div className="flex w-32 flex-col items-center justify-center px-4 py-2">
        <span className="mb-1 text-center text-sm text-black/80">Total</span>
        <span className="text-center text-lg font-semibold text-black/80">
          {counts.total}
        </span>
      </div>
      <div className="bg-brand-500 w-px self-stretch" />
      <div className="flex w-32 flex-col items-center justify-center px-4 py-2">
        <span className="mb-1 text-center text-sm text-black/80">Success</span>
        <span className="text-center text-lg font-semibold text-black/80">
          {counts.success}
        </span>
      </div>
      <div className="bg-brand-500 w-px self-stretch" />
      <div className="flex w-32 flex-col items-center justify-center px-4 py-2">
        <span className="mb-1 text-center text-sm text-black/80">Failed</span>
        <span className="text-center text-lg font-semibold text-black/80">
          {counts.failed}
        </span>
      </div>
      <div className="bg-brand-500 w-px self-stretch" />
      <div className="flex w-32 flex-col items-center justify-center px-4 py-2">
        <span className="mb-1 text-center text-sm text-black/80">
          Unattempted
        </span>
        <span className="text-center text-lg font-semibold text-black/80">
          {counts.unattempted}
        </span>
      </div>
      <div className="bg-brand-500 w-px self-stretch" />
      <div className="flex w-32 flex-col items-center justify-center px-4 py-2">
        <span className="mb-1 text-center text-sm text-black/80">Offline</span>
        <span className="text-center text-lg font-semibold text-black/80">
          {counts.offline}
        </span>
      </div>
    </div>
  );
}
