"use client";

import { ChevronLeftIcon } from "@heroicons/react/24/outline";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Fragment } from "react";

import { JobReportPreview } from "@/app/(private)/(jobs-tasks)/jobs/_core/components/job-report-preview";

export default function JobReportPage() {
  const params = useParams<{ jobId: string }>();
  const jobId = params.jobId;

  return (
    <Fragment>
      <div className="-mx-4 -mt-4 flex flex-row items-center gap-4 bg-white p-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <Link
          href={`/jobs?openJob=${jobId}`}
          aria-label="Back"
          className="text-brand hover:border-brand-500 hover:bg-brand-600/5 focus-visible:outline-brand-500 active:border-brand-500/50 dark:border-brand/15 relative isolate inline-flex items-center justify-center gap-x-2 rounded-lg border-2 border-solid border-gray-300 p-[calc(theme(spacing[2])-1px)] font-sans text-base font-semibold transition-all duration-200 ease-in-out focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1"
        >
          <ChevronLeftIcon className="h-6 w-6 text-black" />
        </Link>
        <h1 className="m-0 p-0 text-xl font-bold text-gray-900">Job Report</h1>
      </div>

      <main className="relative h-[calc(100vh-140px)] min-h-[600px] w-full overflow-hidden">
        <JobReportPreview jobId={jobId} />
      </main>
    </Fragment>
  );
}
