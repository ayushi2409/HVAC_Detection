import { TypographyProps } from "@mui/material";
import clsx from "classnames";
import { DateTime } from "luxon";
import { useState } from "react";

export function DateRenderer({
  millis,
  format = "'on' LLL dd, yyyy 'at' h:mm a",
  variant,
  shouldShowAbsolute = false,
}: TypographyProps & {
  millis: number;
  format?: string;
  shouldShowAbsolute?: boolean;
}) {
  const [shouldShowRelative, setShouldShowRelative] = useState<boolean>(
    !shouldShowAbsolute,
  );
  const date = DateTime.fromMillis(millis);
  const relative = date.toRelative();
  const absolute = date.toFormat(format);

  return (
    <button
      type="button"
      className={clsx(
        "hover:text-brand rounded-md border-none bg-transparent transition-all hover:cursor-pointer",
        {
          "px-0 font-sans text-[0.75rem] leading-normal text-black/60":
            variant === "caption",
          "p-0 text-base font-normal leading-normal":
            variant === "body1" || variant === undefined,
        },
      )}
      onClick={() => setShouldShowRelative(!shouldShowRelative)}
    >
      {shouldShowRelative ? relative : absolute}
    </button>
  );
}
