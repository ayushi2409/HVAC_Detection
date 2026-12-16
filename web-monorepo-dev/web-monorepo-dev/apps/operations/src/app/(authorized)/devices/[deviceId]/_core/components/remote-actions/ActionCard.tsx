"use client";

import { Avatar, Badge } from "@nclarity/ui";
import {
  ChevronRightIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/outline";
import type { ReactNode } from "react";

import type { RemoteActionItem } from "./definitions";

type ActionCardButtonProps = {
  action: RemoteActionItem;
  icon: ReactNode;
  onClick: () => void;
};

export function ActionCardButton({
  action,
  icon,
  onClick,
}: ActionCardButtonProps) {
  return (
    <button
      type="button"
      className="inset-0 flex w-full cursor-pointer items-center gap-4 self-stretch rounded-lg border border-solid border-gray-200 bg-transparent p-2 text-left text-base transition-colors hover:bg-gray-50"
      onClick={onClick}
    >
      <Avatar className="bg-brand-500/10 text-brand-600 flex h-10 w-10 shrink-0 items-center justify-center rounded-md">
        {icon}
      </Avatar>
      <div className="min-w-0 flex-1 items-center ">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <h2 className="my-0 text-base font-semibold leading-tight text-gray-900">
            {action.title}
          </h2>
          {action.highImpact ? (
            <Badge color="amber" size="sm">
              <ExclamationTriangleIcon
                aria-hidden
                className="h-4 w-4 shrink-0"
              />
              High Impact
            </Badge>
          ) : null}
        </div>
        <p className="my-0 text-sm text-gray-600">{action.description}</p>
      </div>
      <ChevronRightIcon
        aria-hidden
        className="h-5 w-5 shrink-0 text-gray-400"
      />
    </button>
  );
}
