"use client";

import type { ReactNode } from "react";

type FieldLabelProps = {
  children: ReactNode;
  required?: boolean;
  trailing?: ReactNode;
  htmlFor?: string;
};

export function FieldLabel({
  children,
  required,
  trailing,
  htmlFor,
}: FieldLabelProps) {
  return (
    <div className="flex items-center justify-between">
      <label htmlFor={htmlFor} className="text-sm font-medium text-gray-700">
        {children}
        {required ? <span className="ml-0.5">*</span> : null}
      </label>
      {trailing}
    </div>
  );
}
