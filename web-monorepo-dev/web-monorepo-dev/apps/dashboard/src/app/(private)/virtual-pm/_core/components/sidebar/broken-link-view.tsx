"use client";

import { LinkSlashIcon } from "@nclarity/ui";
import { LinkIcon } from "@heroicons/react/24/outline";
import Link from "next/link";

export function BrokenLinkView({ buildingId }: { buildingId: string }) {
  return (
    <div className="mt-16 flex flex-1 flex-col items-center justify-start gap-8 p-6 text-center">
      <div className="flex flex-col items-center gap-4">
        <div className="relative">
          <LinkSlashIcon className="h-24 w-24 text-gray-300" />
        </div>
        <p className="text-lg font-semibold leading-snug text-gray-700">
          The BuildOps property linked to this building no longer exists.
        </p>
      </div>

      <Link
        href={`/account/integrations/buildOps/buildings/${buildingId}?returnTo=/virtual-pm/${buildingId}`}
        className="bg-brand-500 hover:bg-brand-800 decoration-none flex items-center justify-center gap-2 rounded-md px-4 py-2 font-semibold text-white shadow-md transition-all duration-200"
      >
        <LinkIcon className="h-5 w-5 text-white" />
        Remap Building
      </Link>
    </div>
  );
}
