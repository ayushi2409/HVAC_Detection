import { Metadata } from "next";

import { JobsTable } from "./_core/components/jobs-table";

export const metadata: Metadata = {
  title: "Jobs - nClarity",
  description: "Manage jobs across your buildings.",
};

export default function JobsPage() {
  return <JobsTable />;
}
