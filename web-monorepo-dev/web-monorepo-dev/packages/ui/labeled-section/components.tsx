"use client";

import clsx from "clsx";
import { HTMLProps, PropsWithRef, ReactNode, forwardRef } from "react";
import { twMerge } from "tailwind-merge";

export type LabeledSectionProps = PropsWithRef<
  HTMLProps<HTMLDivElement> & {
    label?: string;
    children?: ReactNode;
    gutter?: "comfortable" | "compact";
    marginless?: boolean;
  }
>;

export const LabeledSection = forwardRef<HTMLDivElement, LabeledSectionProps>(
  function LabeledSection(props, ref) {
    const { label, children, className, gutter, marginless } = props;
    const labelId = `LabeledSection-${label ?? ""}-id`;

    return (
      <section
        ref={ref}
        aria-labelledby={labelId}
        className={clsx(
          className,
          "relative rounded-md border border-solid border-gray-100 last-of-type:mb-0",
          gutter === "comfortable" && "pb-4 pl-4 pr-4 pt-8",
          gutter === "compact" && "pb-2 pl-4 pr-4 pt-4",
          marginless ? "mb-0" : "mb-8",
        )}
      >
        <span
          id={labelId}
          className={clsx(
            "text-brand-500 absolute bg-white p-2 font-semibold",
            gutter === "comfortable" && "-translate-x-2 -translate-y-9",
            gutter === "compact" && "-translate-x-2 -translate-y-14",
          )}
        >
          {label}
        </span>
        {children}
      </section>
    );
  },
);

export const LabeledSectionNext = forwardRef<
  HTMLDivElement,
  PropsWithRef<
    HTMLProps<HTMLDivElement> & {
      label: string;
      children: ReactNode;
      marginless?: boolean;
    }
  >
>(function LabeledSectionNext(props, ref) {
  const {
    label,
    children,
    className,
    marginless = false,
    ...otherProps
  } = props;

  return (
    <div
      {...otherProps}
      ref={ref}
      className={clsx(
        "relative h-auto w-auto rounded-lg border border-solid border-gray-200 bg-white",
        marginless ? "mb-0" : "mb-7",
      )}
    >
      <span className="text-brand absolute -top-3.5 bg-white px-2 font-medium">
        {label}
      </span>
      <div className={twMerge("p-4", className)}>{children}</div>
    </div>
  );
});
