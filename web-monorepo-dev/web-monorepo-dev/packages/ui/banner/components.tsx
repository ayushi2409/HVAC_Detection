"use client";

import {
  CheckCircleIcon,
  InformationCircleIcon,
  XCircleIcon,
} from "@heroicons/react/20/solid";
import { XMarkIcon } from "@heroicons/react/24/solid";
import { cva } from "class-variance-authority";
import clsx from "clsx";
import { ComponentProps, useState } from "react";

import { IconButton } from "../button/icon";

const bannerStyles = cva(
  "w-full rounded-md border px-4 py-3 text-sm flex items-start gap-3",
  {
    variants: {
      variant: {
        default: "bg-brand text-white border-transparent",
        success: "bg-green-50 text-green-800 border-green-200",
        error: "bg-red-50 text-red-800 border-red-200",
        warning: "bg-yellow-50 text-yellow-800 border-yellow-200",
        info: "bg-blue-50 text-blue-800 border-blue-200",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

const icons = {
  default: InformationCircleIcon,
  success: CheckCircleIcon,
  error: XCircleIcon,
  warning: InformationCircleIcon,
  info: InformationCircleIcon,
};

export function Banner(
  props: ComponentProps<"div"> & {
    variant?: "default" | "success" | "error" | "warning" | "info";
    /** Turn off for state the user must keep seeing, such as a live session. */
    dismissible?: boolean;
  },
) {
  const {
    className,
    children,
    variant,
    dismissible = true,
    ...restProps
  } = props;
  const classes = clsx(bannerStyles({ variant }), className);

  const Icon = icons[variant || "default"];

  const [show, setShow] = useState(true);

  if (!show) return null;

  return (
    <div className={classes} {...restProps}>
      <Icon aria-hidden="true" className="h-5 w-5 flex-shrink-0 self-center" />
      <div className="flex flex-1 items-center justify-between">
        <div className="flex flex-col gap-0.5 text-left">{children}</div>
        {dismissible ? (
          <IconButton
            variant="outlined"
            className="ml-4"
            onClick={() => setShow(false)}
          >
            <XMarkIcon className="h-5 w-5 text-inherit" />
          </IconButton>
        ) : null}
      </div>
    </div>
  );
}
