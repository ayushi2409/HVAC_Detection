"use client";

import { Button } from "@nclarity/ui";
import Link from "next/link";
import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error);
  }, [error]);

  return (
    <main className="grid min-h-full place-items-center bg-gray-100 px-6 py-24 sm:py-32 lg:px-8">
      <div className="rounded-md bg-white px-24 py-8 text-center shadow-md">
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-gray-900 sm:text-5xl">
          An error occurred
        </h1>
        <p className="mb-0 mt-6 text-base text-gray-600">
          Sorry, something went wrong. Please try again later.
        </p>
        <p className="mt-0 text-base leading-7 text-gray-600">
          A report has been sent to our team to fix the issue.
        </p>
        <div className="mt-10 flex items-center justify-center gap-x-6">
          <Link
            href="/"
            className="bg-brand focus-visible:outline-brand-600 hover:bg-brand-500 rounded-md px-3.5 py-2.5 text-sm font-semibold text-white no-underline shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            Go back home
          </Link>
          <Button
            type="button"
            variant="outlined"
            onClick={
              // Attempt to recover by trying to re-render the segment
              () => reset()
            }
          >
            Try again
          </Button>
        </div>
      </div>
    </main>
  );
}
