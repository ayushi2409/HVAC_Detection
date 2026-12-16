"use client";

import { useSearchParams } from "next/navigation";

import { InsightDetailModal } from "@/features/insights/components/detail";

export function InsightDetail() {
  const searchParams = useSearchParams();
  const view = searchParams.get("view");

  if (view !== "insightModal") {
    return null;
  }

  return <InsightDetailModal />;
}
