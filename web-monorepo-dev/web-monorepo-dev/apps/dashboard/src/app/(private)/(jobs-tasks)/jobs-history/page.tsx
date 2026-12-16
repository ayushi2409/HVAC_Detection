import { Metadata } from "next";

import { JobsHistoryTable } from "./_core/components/jobs-history-table";

export const metadata: Metadata = {
  title: "Jobs History - nClarity",
  description: "View job history across your buildings.",
};

export default function JobsHistoryPage() {
  return <JobsHistoryTable />;
}
