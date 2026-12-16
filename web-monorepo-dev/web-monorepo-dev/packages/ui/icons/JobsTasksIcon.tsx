import { ClipboardDocumentListIcon } from "@heroicons/react/24/outline";
import { SVGProps } from "react";

export function JobsTasksIcon({
  ref: _ref,
  style,
  ...props
}: SVGProps<SVGSVGElement>) {
  return (
    <ClipboardDocumentListIcon {...props} style={{ ...style, fill: "none" }} />
  );
}
