/* eslint-disable react/jsx-sort-props */
"use client";

import { Button } from "@nclarity/ui";
import ChevronLeftIcon from "@heroicons/react/16/solid/ChevronLeftIcon";
import { useRouter } from "next/navigation";

export type BuildingFormHeaderProps = {
  title: string;
  submitLabel: string;
};

export function BuildingFormHeader({
  title,
  submitLabel,
}: BuildingFormHeaderProps) {
  const router = useRouter();

  return (
    <header className="sticky top-0 z-10">
      <div className="flex flex-row items-center justify-between px-6 py-4">
        <div className="flex items-center gap-4">
          <Button
            type="button"
            variant="outlined"
            onClick={() => router.back()}
            size="medium"
          >
            <ChevronLeftIcon className="text-dark h-6 w-6" />
          </Button>
          <h1 className="m-0 text-2xl font-semibold text-gray-900">{title}</h1>
        </div>
        <div className="flex gap-3">
          <Button
            type="button"
            variant="outlined"
            onClick={() => router.back()}
            size="medium"
          >
            Cancel
          </Button>
          <Button type="submit" className="min-w-[150px]" size="medium">
            {submitLabel}
          </Button>
        </div>
      </div>
    </header>
  );
}
