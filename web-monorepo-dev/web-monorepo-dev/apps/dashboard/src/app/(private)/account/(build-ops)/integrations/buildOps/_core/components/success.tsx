"use client";

import { Button } from "@nclarity/ui";
import { CheckCircleIcon } from "@heroicons/react/24/solid";
import { useRouter } from "next/navigation";

export function BuildOpsSuccess() {
  const router = useRouter();

  function handleStartSession() {
    router.push("/virtual-pm");
  }

  return (
    <div className="mx-auto my-5 flex w-[550px] flex-col items-center justify-center rounded-lg bg-white px-8 py-12 shadow-sm">
      <CheckCircleIcon className="h-16 w-16 text-green-500" />
      <div className="flex flex-col items-center gap-2 text-center">
        <h2 className="text-lg font-semibold text-gray-800">
          Integration Completed!
        </h2>
      </div>
      <Button onClick={handleStartSession}>Start First vPM Session</Button>
    </div>
  );
}
