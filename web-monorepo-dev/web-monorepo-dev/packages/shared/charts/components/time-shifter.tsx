import clsx from "clsx";
import React from "react";

type ShiftChartButtonProps = React.HTMLProps<HTMLButtonElement>;

export function ShiftChartButton(props: ShiftChartButtonProps) {
  const { className, ...otherProps } = props;

  return (
    <button
      {...otherProps}
      type="button"
      className={clsx(
        ...[
          // Base
          "relative isolate inline-flex items-center justify-center",
          "gap-x-2 rounded-sm font-sans text-base font-semibold",
          "hover:cursor-pointer",
          "transition-all duration-200 ease-in-out",

          // Focus
          "focus:outline-brand-50 focus:outline-none focus:outline focus:outline-2 focus:outline-offset-1",

          // Disabled
          "disabled:cursor-not-allowed disabled:opacity-50",

          // Optical border, implemented as the button background to avoid corner artifacts
          "bg-brand-50 border-none bg-opacity-10",

          // text color
          "text-brand-500",

          // Disabled
          "disabled:shadow-none",

          // active styles
          "active:inset-brand-100 active:inset-solid",

          // hover styles
          "hover:bg-opacity-20",

          // // Icon
          // "[&>[data-slot=icon]]:size-5 [&>[data-slot=icon]]:sm:size-4 forced-colors:[--btn-icon:ButtonText] forced-colors:data-[hover]:[--btn-icon:ButtonText] [&>[data-slot=icon]]:-mx-0.5 [&>[data-slot=icon]]:my-0.5 [&>[data-slot=icon]]:shrink-0 [&>[data-slot=icon]]:text-[--btn-icon] [&>[data-slot=icon]]:sm:my-1",
        ],
        className,
      )}
    />
  );
}
