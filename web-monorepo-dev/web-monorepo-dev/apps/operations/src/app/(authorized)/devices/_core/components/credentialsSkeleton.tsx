import { Fragment } from "react";

export function CredentialSkeleton() {
  return (
    <Fragment>
      {[...Array(3)].map((_, i) => (
        <div
          key={i}
          className="animate-pulse rounded-lg border border-gray-200 bg-white p-4 shadow-sm"
        >
          <div className="mb-2 h-4 w-24 rounded bg-gray-300" />
          <div className="h-4 w-full rounded bg-gray-200" />
        </div>
      ))}
    </Fragment>
  );
}
