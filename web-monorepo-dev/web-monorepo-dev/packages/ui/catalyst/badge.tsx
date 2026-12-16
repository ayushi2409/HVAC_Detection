import {
  Button as HeadlessButton,
  type ButtonProps as HeadlessButtonProps,
} from "@headlessui/react";
import { cva, type VariantProps } from "class-variance-authority";
import clsx from "clsx";
import React from "react";

import { TouchTarget } from "./button";
import { Link } from "./link";

const badgeVariants = cva(
  "items-center gap-x-1.5 rounded-md font-medium forced-colors:outline",
  {
    variants: {
      color: {
        ["red-accent"]:
          "bg-red-500 text-white group-data-[hover]:bg-red-800 dark:bg-red-800/10 dark:text-red-400 dark:group-data-[hover]:bg-red-800/20",
        red: "bg-red-500/15 text-red-700 group-data-[hover]:bg-red-500/25 dark:bg-red-500/10 dark:text-red-400 dark:group-data-[hover]:bg-red-500/20",
        orange:
          "bg-orange-500/15 text-orange-700 group-data-[hover]:bg-orange-500/25 dark:bg-orange-500/10 dark:text-orange-400 dark:group-data-[hover]:bg-orange-500/20",
        amber:
          "bg-amber-400/20 text-amber-700 group-data-[hover]:bg-amber-400/30 dark:bg-amber-400/10 dark:text-amber-400 dark:group-data-[hover]:bg-amber-400/15",
        yellow:
          "bg-yellow-400/20 text-yellow-700 group-data-[hover]:bg-yellow-400/30 dark:bg-yellow-400/10 dark:text-yellow-300 dark:group-data-[hover]:bg-yellow-400/15",
        lime: "bg-lime-400/20 text-lime-700 group-data-[hover]:bg-lime-400/30 dark:bg-lime-400/10 dark:text-lime-300 dark:group-data-[hover]:bg-lime-400/15",
        green:
          "bg-green-500/15 text-green-700 group-data-[hover]:bg-green-500/25 dark:bg-green-500/10 dark:text-green-400 dark:group-data-[hover]:bg-green-500/20",
        emerald:
          "bg-emerald-500/15 text-emerald-700 group-data-[hover]:bg-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-400 dark:group-data-[hover]:bg-emerald-500/20",
        teal: "bg-teal-500/15 text-teal-700 group-data-[hover]:bg-teal-500/25 dark:bg-teal-500/10 dark:text-teal-300 dark:group-data-[hover]:bg-teal-500/20",
        cyan: "bg-cyan-400/20 text-cyan-700 group-data-[hover]:bg-cyan-400/30 dark:bg-cyan-400/10 dark:text-cyan-300 dark:group-data-[hover]:bg-cyan-400/15",
        sky: "bg-sky-500/15 text-sky-700 group-data-[hover]:bg-sky-500/25 dark:bg-sky-500/10 dark:text-sky-300 dark:group-data-[hover]:bg-sky-500/20",
        blue: "bg-blue-500/15 text-blue-700 group-data-[hover]:bg-blue-500/25 dark:text-blue-400 dark:group-data-[hover]:bg-blue-500/25",
        indigo:
          "bg-indigo-500/15 text-indigo-700 group-data-[hover]:bg-indigo-500/25 dark:text-indigo-400 dark:group-data-[hover]:bg-indigo-500/20",
        violet:
          "bg-violet-500/15 text-violet-700 group-data-[hover]:bg-violet-500/25 dark:text-violet-400 dark:group-data-[hover]:bg-violet-500/20",
        purple:
          "bg-purple-500/15 text-purple-700 group-data-[hover]:bg-purple-500/25 dark:text-purple-400 dark:group-data-[hover]:bg-purple-500/20",
        fuchsia:
          "bg-fuchsia-400/15 text-fuchsia-700 group-data-[hover]:bg-fuchsia-400/25 dark:bg-fuchsia-400/10 dark:text-fuchsia-400 dark:group-data-[hover]:bg-fuchsia-400/20",
        pink: "bg-pink-400/15 text-pink-700 group-data-[hover]:bg-pink-400/25 dark:bg-pink-400/10 dark:text-pink-400 dark:group-data-[hover]:bg-pink-400/20",
        rose: "bg-rose-400/15 text-rose-700 group-data-[hover]:bg-rose-400/25 dark:bg-rose-400/10 dark:text-rose-400 dark:group-data-[hover]:bg-rose-400/20",
        zinc: "bg-zinc-600/10 text-zinc-700 group-data-[hover]:bg-zinc-600/20 dark:bg-white/5 dark:text-zinc-400 dark:group-data-[hover]:bg-white/10",
        brand:
          "bg-brand-600/10 text-brand-700 group-data-[hover]:bg-brand-600/20 dark:bg-white/5 dark:text-brand-400 dark:group-data-[hover]:bg-white/10",
        region: "bg-brand/25 text-brand font-bold",
        reviewed:
          "bg-reviewedAlert/20 text-reviewedAlert group-data-[hover]:bg-reviewedAlert/30",
      },
      size: {
        sm: "px-1 py-0.5 text-xs/4",
        md: "px-1.5 py-0.5 text-sm/5 sm:text-xs/5",
        lg: "px-2 py-1 text-base/6 sm:text-sm/6",
      },
      display: {
        flex: "inline-flex",
        block: "inline-block max-w-28 truncate",
      },
    },
    defaultVariants: {
      color: "zinc",
      size: "md",
      display: "flex",
    },
  },
);

type BadgeProps = VariantProps<typeof badgeVariants> & {
  truncate?: boolean;
};

export function Badge({
  color = "zinc",
  size = "md",
  truncate = false,
  className,
  ...props
}: BadgeProps & React.ComponentPropsWithoutRef<"span">) {
  const display = truncate ? "block" : "flex";

  return (
    <span
      {...props}
      className={clsx(badgeVariants({ color, size, display }), className)}
    />
  );
}

type BadgeButtonProps = BadgeProps & {
  children: React.ReactNode;
} & (HeadlessButtonProps | React.ComponentPropsWithoutRef<typeof Link>);

export const BadgeButton = React.forwardRef(function BadgeButton(
  {
    color = "zinc",
    size = "md",
    truncate = false,
    className,
    children,
    ...props
  }: BadgeButtonProps,
  ref: React.ForwardedRef<HTMLElement>,
) {
  const classes = clsx(
    className,
    "group relative inline-flex rounded-md border-none bg-transparent focus:outline-none data-[focus]:outline data-[focus]:outline-2 data-[focus]:outline-offset-2 data-[focus]:outline-blue-500",
  );

  return "href" in props ? (
    <Link
      {...props}
      ref={ref as React.ForwardedRef<HTMLAnchorElement>}
      className={classes}
    >
      <TouchTarget>
        <Badge truncate={truncate} color={color} size={size}>
          {children}
        </Badge>
      </TouchTarget>
    </Link>
  ) : (
    <HeadlessButton {...props} ref={ref} className={classes}>
      <TouchTarget>
        <Badge truncate={truncate} color={color} size={size}>
          {children}
        </Badge>
      </TouchTarget>
    </HeadlessButton>
  );
});
