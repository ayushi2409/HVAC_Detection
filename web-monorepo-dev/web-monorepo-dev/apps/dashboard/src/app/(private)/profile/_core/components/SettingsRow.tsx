"use client";

import clsx from "classnames";
import React from "react";

type SettingsRowProps = {
  label: string;
  description?: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
  /** Suppresses the divider on the last row of a card. */
  isLast?: boolean;
};

/**
 * One line of a settings card: what it is on the left, what it says in the
 * middle, what you can do about it on the right.
 *
 * Rows carry their own divider rather than the card drawing separators,
 * because a card cannot know which of its children render conditionally.
 */
export function SettingsRow({
  label,
  description,
  children,
  action,
  isLast = false,
}: SettingsRowProps) {
  return (
    <div
      className={clsx(
        "flex flex-col gap-2 px-4 py-2.5 sm:flex-row sm:items-center sm:gap-4",
        !isLast && "border-b border-gray-100",
      )}
    >
      <div className="sm:w-40 sm:shrink-0">
        <p className="text-sm font-medium text-gray-900">{label}</p>
        {description ? (
          <p className="text-xs text-gray-500">{description}</p>
        ) : null}
      </div>

      <div className="min-w-0 flex-1 text-sm text-gray-700">{children}</div>

      {action ? <div className="sm:shrink-0">{action}</div> : null}
    </div>
  );
}

type SettingsCardProps = {
  children: React.ReactNode;
  className?: string;
};

export function SettingsCard({ children, className }: SettingsCardProps) {
  return (
    <div
      className={clsx(
        "overflow-hidden rounded-lg border border-gray-200 bg-white",
        className,
      )}
    >
      {children}
    </div>
  );
}

type SettingsSectionHeaderProps = {
  title: string;
  description: string;
};

export function SettingsSectionHeader({
  title,
  description,
}: SettingsSectionHeaderProps) {
  return (
    <div className="mb-2">
      <h2 className="text-base font-semibold text-gray-900">{title}</h2>
      <p className="text-sm text-gray-500">{description}</p>
    </div>
  );
}
