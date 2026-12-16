"use client";

import { LinkSlashIcon } from "@nclarity/ui";
import { LinkIcon } from "@heroicons/react/24/outline";
import Link from "next/link";

type BuildOpsNotConnectedNoticeProps = {
  entity: "job" | "task";
};

export function BuildOpsNotConnectedNotice({
  entity,
}: BuildOpsNotConnectedNoticeProps) {
  return (
    <div className="mt-16 flex flex-1 flex-col items-center justify-start gap-8 p-6 text-center">
      <div className="flex flex-col items-center gap-4">
        <LinkSlashIcon className="h-24 w-24 text-gray-300" />
        <p className="text-lg font-semibold leading-snug text-gray-700">
          BuildOps is not connected. Please connect first to create a {entity}.
        </p>
      </div>

      <Link
        href="/account/integrations?provider=buildops"
        className="bg-brand-500 hover:bg-brand-800 flex items-center justify-center gap-2 rounded-md px-4 py-2 font-semibold text-white no-underline shadow-md transition-all duration-200"
      >
        <LinkIcon className="h-5 w-5 text-white" />
        Connect BuildOps
      </Link>
    </div>
  );
}
