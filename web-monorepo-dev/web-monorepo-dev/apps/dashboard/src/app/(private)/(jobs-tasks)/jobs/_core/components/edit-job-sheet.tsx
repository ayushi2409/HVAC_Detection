"use client";

import { SheetPanel, Spinner } from "@nclarity/ui";

import { useGetJobDetailQuery } from "@/core/queries/jobs.queries";
import { JobForm } from "./job-form";

type EditJobSheetProps = {
  jobId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function EditJobSheet({ jobId, open, onOpenChange }: EditJobSheetProps) {
  const jobDetailQuery = useGetJobDetailQuery(jobId);

  const renderContent = () => {
    if (jobDetailQuery.isLoading) {
      return (
        <div className="flex h-full items-center justify-center">
          <Spinner />
        </div>
      );
    }

    if (jobDetailQuery.isError || !jobDetailQuery.data) {
      return (
        <div className="flex h-full items-center justify-center">
          <p className="text-sm text-black/45">Unable to load job details.</p>
        </div>
      );
    }

    return (
      <JobForm
        mode="edit"
        job={jobDetailQuery.data}
        onClose={() => onOpenChange(false)}
      />
    );
  };

  return (
    <SheetPanel open={open} title="Edit Job" onOpenChange={onOpenChange}>
      {renderContent()}
    </SheetPanel>
  );
}
