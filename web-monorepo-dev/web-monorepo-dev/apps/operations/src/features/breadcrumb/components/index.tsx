"use client";

import { ChevronLeftIcon } from "@heroicons/react/24/solid";
import Link from "next/link";
import { useSelectedLayoutSegments } from "next/navigation";

import Segment from "./segment";

export function Breadcrumbs() {
  const segments = useSelectedLayoutSegments();

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <nav className="sm:hidden" aria-label="Back">
        <Link
          href=".."
          className="hover:text-brand-700 flex items-center text-sm font-medium text-gray-500"
        >
          <ChevronLeftIcon
            className="-ml-1 mr-1 h-5 w-5 flex-shrink-0 text-gray-400"
            aria-hidden="true"
          />
          Back
        </Link>
      </nav>
      <nav className="hidden sm:flex" aria-label="Breadcrumb">
        <ol className="my-0 flex list-none items-center space-x-4 p-0 ">
          {segments.map((segment, index) => (
            <Segment key={segment} position={index + 1} segment={segment} />
          ))}
        </ol>
      </nav>
    </div>
  );
}
