"use client";

import { useMemo } from "react";

import { useModelAccuracyQuery } from "../hooks/useModelAccuracyQuery";

export function ModelAccuracySummary() {
  const { selectedCorporation, modelAccuracyData } = useModelAccuracyQuery();

  // Rows are already per-device totals, so the header counts are just their sum
  // across every device in the current filter selection.
  const { totalCount, correctCount, falsePositiveCount } = useMemo(() => {
    const records = modelAccuracyData.data ?? [];

    return records.reduce(
      (totals, record) => ({
        totalCount: totals.totalCount + record.totalCount,
        correctCount: totals.correctCount + record.correctCount,
        falsePositiveCount:
          totals.falsePositiveCount + record.falsePositiveCount,
      }),
      { totalCount: 0, correctCount: 0, falsePositiveCount: 0 },
    );
  }, [modelAccuracyData.data]);

  if (!selectedCorporation || modelAccuracyData.isLoading) {
    return null;
  }

  return (
    <div className="border-brand-500 flex shrink-0 items-stretch rounded-md border border-solid bg-white">
      <div className="flex w-36 flex-col items-center justify-center px-4 py-2">
        <span className="mb-1 text-center text-sm text-black/80">
          Total
          <br />
          Count
        </span>
        <span className="text-center text-lg font-semibold text-black/80">
          {totalCount}
        </span>
      </div>
      <div className="bg-brand-500 w-px self-stretch" />
      <div className="flex w-36 flex-col items-center justify-center px-4 py-2">
        <span className="mb-1 text-center text-sm text-black/80">
          Total
          <br />
          Correct
        </span>
        <span className="text-center text-lg font-semibold text-black/80">
          {correctCount}
        </span>
      </div>
      <div className="bg-brand-500 w-px self-stretch" />
      <div className="flex w-36 flex-col items-center justify-center px-4 py-2">
        <span className="mb-1 text-center text-sm text-black/80">
          Total
          <br />
          False Positive
        </span>
        <span className="text-center text-lg font-semibold text-black/80">
          {falsePositiveCount}
        </span>
      </div>
    </div>
  );
}
