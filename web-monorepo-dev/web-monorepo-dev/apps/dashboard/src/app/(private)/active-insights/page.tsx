import { Metadata } from "next";

import { ActiveInsightsFeature } from "@/app/(private)/active-insights/_core/components/active-insights-feature";
import { parseSelectedFaultId } from "@/app/(private)/active-insights/_core/insights-helpers";

export const metadata: Metadata = {
  title: "Active Insights - nClarity",
  description: "Review and act on current equipment insights.",
};

export default async function ActiveInsightsPage(props: {
  searchParams: { id?: string };
}) {
  const selectedFaultId = parseSelectedFaultId(props.searchParams.id);

  return <ActiveInsightsFeature selectedFaultId={selectedFaultId} />;
}
