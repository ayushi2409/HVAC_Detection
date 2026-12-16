"use client";

import { Button } from "@nclarity/ui";
import Image from "next/image";

import sleepingIcon from "@/assets/sleeping.svg";

type EmptyStateProps = {
  message: string;
  ctaLabel: string;
  onCta: () => void;
  disabled?: boolean;
  disabledMessage?: string;
};

export function EmptyState({
  message,
  ctaLabel,
  onCta,
  disabled,
  disabledMessage,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-6 px-6 py-16">
      <Image src={sleepingIcon} alt="" width={80} height={80} />
      <p className="m-0 text-center text-base text-gray-700">{message}</p>
      <div className="flex flex-col items-center gap-2">
        <Button
          variant="filled"
          disabled={disabled}
          className={
            disabled
              ? "bg-gray-400 text-white hover:bg-gray-400 disabled:opacity-100"
              : undefined
          }
          onClick={onCta}
        >
          {ctaLabel}
        </Button>
        {disabled && disabledMessage ? (
          <p className="m-0 text-center text-sm font-medium text-red-600">
            {disabledMessage}
          </p>
        ) : null}
      </div>
    </div>
  );
}
