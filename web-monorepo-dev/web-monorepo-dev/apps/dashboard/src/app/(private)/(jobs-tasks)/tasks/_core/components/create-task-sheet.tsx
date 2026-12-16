"use client";

import { SheetPanel, Spinner } from "@nclarity/ui";
import { Fragment, useState } from "react";

import { BuildOpsNotConnectedNotice } from "../../../_core/components/buildops-not-connected-notice";
import { useBuildOpsConnection } from "../../../_core/hooks/use-buildops-connection";
import {
  JobDetailsSheet,
  useJobDetailsPanel,
} from "../../../jobs/_core/components/job-details-sheet";
import { JobsService } from "../../../jobs/_core/services/jobs.service";
import type { JobListItem } from "../../../jobs/_core/types/job-list";
import { getEquipmentName } from "../../../jobs/_core/utils/equipment";
import type { LockedTaskEquipment, SavedTaskInfo } from "../types/create-task";
import { CreateTaskForm } from "./create-task-form";
import { EditTaskSheet } from "./edit-task-sheet";

export type CreateTaskSheetProps =
  | {
      mode: "open";
      open: boolean;
      onOpenChange: (open: boolean) => void;
    }
  | {
      mode: "locked";
      open: boolean;
      onOpenChange: (open: boolean) => void;
      origin: "FROM_INSIGHT" | "FROM_CHART" | "MANUAL";
      originId?: string;
      originTimestamp?: string;
      equipment: LockedTaskEquipment;
      description?: string;
      jobId?: string;
      jobTitle?: string;
    };

export function CreateTaskSheet(props: CreateTaskSheetProps) {
  const { mode, open, onOpenChange } = props;
  const { isConnected, isLoading } = useBuildOpsConnection();
  const [jobForDetails, setJobForDetails] = useState<JobListItem | null>(null);
  const [draftJobForDetails, setDraftJobForDetails] =
    useState<JobListItem | null>(null);
  const [draftTask, setDraftTask] = useState<SavedTaskInfo | null>(null);
  const [sheetContentElement, setSheetContentElement] =
    useState<HTMLDivElement | null>(null);
  const [isFormBusy, setIsFormBusy] = useState(false);

  const handleJobReady = async (jobId: string, equipmentId: string) => {
    const jobs = await JobsService.getJobs({ equipmentId, status: "IN_DRAFT" });
    const job = jobs.data.find((item) => item.id === jobId) ?? null;

    if (job) {
      setJobForDetails(job);
    } else {
      onOpenChange(false);
    }
  };

  const handleDraftJobReady = async (jobId: string, equipmentId: string) => {
    const jobs = await JobsService.getJobs({ equipmentId, status: "IN_DRAFT" });
    const job = jobs.data.find((item) => item.id === jobId) ?? null;

    if (job) setDraftJobForDetails(job);
  };

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) setJobForDetails(null);
    onOpenChange(isOpen);
  };

  const jobDetailsPanel = useJobDetailsPanel(
    jobForDetails,
    handleOpenChange,
    sheetContentElement,
  );

  const renderTaskForm = () => {
    if (isLoading) {
      return (
        <div className="flex h-full items-center justify-center">
          <Spinner />
        </div>
      );
    }

    if (!isConnected) {
      return <BuildOpsNotConnectedNotice entity="task" />;
    }

    if (mode === "locked") {
      const {
        origin,
        originId,
        originTimestamp,
        equipment,
        description,
        jobId,
        jobTitle,
      } = props;

      return (
        <CreateTaskForm
          mode="locked"
          origin={origin}
          originId={originId}
          originTimestamp={originTimestamp}
          equipment={equipment}
          description={description}
          jobId={jobId}
          jobTitle={jobTitle}
          onClose={() => onOpenChange(false)}
        />
      );
    }

    return (
      <CreateTaskForm
        mode="open"
        onClose={() => onOpenChange(false)}
        onJobReady={handleJobReady}
        onDraftSaved={setDraftTask}
        onBusyChange={setIsFormBusy}
      />
    );
  };

  const isShowingJobDetails = !!jobForDetails;
  const isBundlingJob = isFormBusy && !isShowingJobDetails;

  return (
    <Fragment>
      <SheetPanel
        open={open}
        hideTitleBorder={isShowingJobDetails}
        title={isShowingJobDetails ? jobDetailsPanel.title : "Create Task"}
        titleAction={
          isShowingJobDetails ? jobDetailsPanel.titleAction : undefined
        }
        overlay={
          isBundlingJob ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 bg-white/50 backdrop-blur-sm">
              <Spinner />
              <p className="m-0 text-sm font-medium text-gray-700">Saving...</p>
            </div>
          ) : undefined
        }
        onOpenChange={handleOpenChange}
        onBack={isShowingJobDetails ? jobDetailsPanel.onBack : undefined}
        onContentRef={setSheetContentElement}
      >
        {isShowingJobDetails ? jobDetailsPanel.body : renderTaskForm()}
        {isShowingJobDetails ? jobDetailsPanel.overlays : null}
        {jobForDetails ? (
          <CreateTaskSheet
            mode="locked"
            open={jobDetailsPanel.isCreateTaskOpen}
            origin="MANUAL"
            jobId={jobForDetails.id}
            jobTitle={jobForDetails.title}
            equipment={{
              buildingId: jobForDetails.building.id,
              buildingName: jobForDetails.building.name,
              equipmentId: jobForDetails.equipment.id,
              equipmentName: getEquipmentName(jobForDetails.equipment),
            }}
            onOpenChange={jobDetailsPanel.onCreateTaskOpenChange}
          />
        ) : null}
      </SheetPanel>
      <JobDetailsSheet
        job={draftJobForDetails}
        onOpenChange={(isOpen) => {
          if (!isOpen) setDraftJobForDetails(null);
        }}
      />
      {draftTask ? (
        <EditTaskSheet
          open
          taskId={draftTask.id}
          title={draftTask.title}
          description={draftTask.description}
          jobId={draftTask.jobId}
          jobTitle={draftTask.jobTitle}
          equipment={{
            buildingId: draftTask.buildingId,
            buildingName: draftTask.buildingName ?? "",
            equipmentId: draftTask.equipmentId,
            equipmentName: draftTask.equipmentName ?? "",
          }}
          onJobReady={handleDraftJobReady}
          onOpenChange={(isOpen) => {
            if (!isOpen) setDraftTask(null);
          }}
        />
      ) : null}
    </Fragment>
  );
}
