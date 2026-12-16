"use client";

import { SheetPanel, Spinner } from "@nclarity/ui";
import { Fragment, useState } from "react";

import { BuildOpsNotConnectedNotice } from "../../../_core/components/buildops-not-connected-notice";
import { useBuildOpsConnection } from "../../../_core/hooks/use-buildops-connection";
import { JobsService } from "../services/jobs.service";
import type { CreatedJob } from "../types/create-job";
import type { JobListItem } from "../types/job-list";
import { JobDetailsSheet } from "./job-details-sheet";
import { JobForm } from "./job-form";

type CreateJobSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function CreateJobSheet({ open, onOpenChange }: CreateJobSheetProps) {
  const { isConnected, isLoading } = useBuildOpsConnection();
  const [jobForDetails, setJobForDetails] = useState<JobListItem | null>(null);

  const handleCreated = async (createdJob: CreatedJob) => {
    const jobs = await JobsService.getJobs({
      equipmentId: createdJob.equipmentId,
      status: "IN_DRAFT",
    });
    const job = jobs.data.find((item) => item.id === createdJob.id) ?? null;

    if (job) setJobForDetails(job);
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex h-full items-center justify-center">
          <Spinner />
        </div>
      );
    }

    if (!isConnected) {
      return <BuildOpsNotConnectedNotice entity="job" />;
    }

    return (
      <JobForm
        mode="create"
        onClose={() => onOpenChange(false)}
        onCreated={handleCreated}
      />
    );
  };

  return (
    <Fragment>
      <SheetPanel open={open} title="Create Job" onOpenChange={onOpenChange}>
        {renderContent()}
      </SheetPanel>
      <JobDetailsSheet
        job={jobForDetails}
        onOpenChange={(isOpen) => {
          if (!isOpen) setJobForDetails(null);
        }}
      />
    </Fragment>
  );
}
