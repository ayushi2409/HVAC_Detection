"use client";

import {
  Banner,
  Button,
  IconButton,
  Tabs,
  TabsList,
  TabsTrigger,
  TextField,
} from "@nclarity/ui";
import {
  MagnifyingGlassIcon,
  PlusIcon,
  TrashIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import {
  notFound,
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";
import { useFeatureFlagEnabled } from "posthog-js/react";
import { Fragment, useEffect, useState } from "react";

import { isJobReportRoute } from "@/app/(private)/_core/shared/jobs-tasks-route-matchers";
import { useGetJobsQuery } from "@/core/queries/jobs.queries";
import { useGetTasksQuery } from "@/core/queries/tasks.queries";
import { setJobsTasksSearch } from "./_core/store/use-jobs-tasks-search";
import { CreateJobSheet } from "./jobs/_core/components/create-job-sheet";
import { BundleTasksPanel } from "./tasks/_core/components/bundle-tasks-panel";
import { CreateTaskSheet } from "./tasks/_core/components/create-task-sheet";
import { TaskConfirmModal } from "./tasks/_core/components/task-confirm-modal";
import { useBundleValidation } from "./tasks/_core/hooks/use-bundle-validation";
import { useDeleteTasks } from "./tasks/_core/hooks/use-delete-tasks";
import {
  clearTaskSelection,
  useTaskSelectionStore,
} from "./tasks/_core/store/use-task-selection";

const tabClassName =
  "!h-full !box-border !rounded-lg !text-[14px] !font-normal !leading-[1.2] !tracking-normal text-center !text-gray-900 data-[state=active]:after:!hidden data-[state=active]:bg-brand-400 data-[state=active]:!font-semibold  data-[state=active]:!text-white data-[state=active]:!h-9";

function getActiveTab(pathname: string) {
  if (pathname.startsWith("/jobs-history")) return "jobs-history";
  if (pathname.startsWith("/jobs")) return "jobs";

  return "tasks";
}

export default function JobsTasksLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeTab = getActiveTab(pathname);
  const createLabel = activeTab === "tasks" ? "Create Task" : "Create Job";
  const [isCreateJobOpen, setIsCreateJobOpen] = useState(false);
  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false);
  const [isBundlePanelOpen, setIsBundlePanelOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const selectedTasks = useTaskSelectionStore((state) => state.selectedTasks);
  const hasTaskSelection = activeTab === "tasks" && selectedTasks.length > 0;
  const { canBundle, isInvalidCombination } =
    useBundleValidation(selectedTasks);
  const deleteTasksMutation = useDeleteTasks();
  const isJobsTasksEnabled = useFeatureFlagEnabled("jobs_tasks_enablement");
  const jobsQuery = useGetJobsQuery();
  const jobsCount = jobsQuery.data?.totalCount;
  const tasksQuery = useGetTasksQuery();
  const tasksCount = tasksQuery.data?.totalCount;

  const [search, setSearch] = useState(searchParams.get("searchString") ?? "");

  useEffect(() => {
    setJobsTasksSearch(searchParams.get("searchString") ?? "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setJobsTasksSearch(search);

      const params = new URLSearchParams(searchParams.toString());

      if (search) {
        params.set("searchString", search);
      } else {
        params.delete("searchString");
      }

      router.replace(`${pathname}?${params.toString()}`);
    }, 500);

    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  useEffect(() => {
    if (activeTab !== "tasks") clearTaskSelection();
  }, [activeTab]);

  if (isJobsTasksEnabled === false) {
    notFound();
  }

  if (isJobsTasksEnabled === undefined) {
    return null;
  }

  if (isJobReportRoute(pathname)) {
    return <main>{children}</main>;
  }

  return (
    <main className="flex h-full min-h-0 flex-1 flex-col">
      <div className="shrink-0">
        <h1 className="m-0 text-[20px] font-medium leading-none tracking-[-0.02em] text-gray-900">
          Jobs & Tasks
        </h1>
        <div className="mt-5 flex items-center justify-between">
          {hasTaskSelection ? (
            <div className="flex h-10 items-center gap-2">
              <IconButton
                aria-label="Clear selection"
                variant="outlined"
                onClick={() => clearTaskSelection()}
              >
                <XMarkIcon className="h-4 w-4" />
              </IconButton>
              <span className="text-sm font-medium text-gray-900">
                {selectedTasks.length} task
                {selectedTasks.length === 1 ? "" : "s"} selected
              </span>
            </div>
          ) : (
            <Tabs
              value={activeTab}
              onValueChange={(value) => router.push(`/${value}`)}
            >
              <TabsList
                className="!h-10 !gap-0 !p-0"
                style={{
                  border: "1px solid #E5E7EB",
                  borderRadius: "0.5rem",
                }}
              >
                <TabsTrigger value="tasks" className={tabClassName}>
                  Tasks{tasksCount !== undefined ? ` (${tasksCount})` : ""}
                </TabsTrigger>
                <span className="mx-[2px] h-6 w-px bg-gray-300" />
                <TabsTrigger value="jobs" className={tabClassName}>
                  Jobs{jobsCount !== undefined ? ` (${jobsCount})` : ""}
                </TabsTrigger>
                <span className="mx-[2px] h-6 w-px bg-gray-300" />
                <TabsTrigger value="jobs-history" className={tabClassName}>
                  Jobs History
                </TabsTrigger>
              </TabsList>
            </Tabs>
          )}
          <div className="flex h-10 items-center gap-3">
            <TextField
              icon={<MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />}
              className="w-72"
              placeholder="Search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            {hasTaskSelection ? (
              <Fragment>
                <IconButton
                  aria-label="Delete selected tasks"
                  variant="filled"
                  className="h-10 w-10 shrink-0 !rounded-md border-0 bg-[#b32119] text-white shadow-none hover:bg-[#9a1a13]"
                  onClick={() => setIsDeleteConfirmOpen(true)}
                >
                  <TrashIcon className="h-5 w-5" />
                </IconButton>
                <Button
                  className="h-10 py-0 text-[14px] font-bold leading-[1.2] tracking-normal !text-white"
                  disabled={!canBundle}
                  onClick={() => setIsBundlePanelOpen(true)}
                >
                  Bundle & Publish
                </Button>
              </Fragment>
            ) : (
              <Button
                className="h-10 py-0 text-[14px] font-bold leading-[1.2] tracking-normal !text-white"
                onClick={() => {
                  if (activeTab === "jobs") setIsCreateJobOpen(true);
                  else if (activeTab === "tasks") setIsCreateTaskOpen(true);
                }}
              >
                <PlusIcon className="h-4 w-4" /> {createLabel}
              </Button>
            )}
          </div>
        </div>
        {hasTaskSelection && isInvalidCombination ? (
          <Banner variant="warning" dismissible={false} className="mt-4">
            Only tasks of same equipment and without an assigned job can be
            bundled .
          </Banner>
        ) : null}
      </div>
      <div className="mt-4 min-h-0 flex-1">{children}</div>
      <CreateJobSheet
        open={isCreateJobOpen}
        onOpenChange={setIsCreateJobOpen}
      />
      <CreateTaskSheet
        mode="open"
        open={isCreateTaskOpen}
        onOpenChange={setIsCreateTaskOpen}
      />
      <BundleTasksPanel
        open={isBundlePanelOpen}
        selectedTasks={selectedTasks}
        onOpenChange={setIsBundlePanelOpen}
      />
      <TaskConfirmModal
        variant="delete"
        isOpen={isDeleteConfirmOpen}
        isLoading={deleteTasksMutation.isLoading}
        taskCount={selectedTasks.length}
        onClose={() => setIsDeleteConfirmOpen(false)}
        onConfirm={() => {
          deleteTasksMutation.mutate(selectedTasks, {
            onSuccess: () => {
              setIsDeleteConfirmOpen(false);
              clearTaskSelection();
            },
          });
        }}
      />
    </main>
  );
}
