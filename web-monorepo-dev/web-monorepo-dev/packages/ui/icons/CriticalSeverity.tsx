import { SVGProps } from "react";

export function CriticalSeverityIcon({
  className,
  ...props
}: SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} viewBox="0 0 16 16">
      <path
        d="M3.47876 7.9c-.5.3-1.1.1-1.4-.4s-.1-1 .4-1.3l5-3c.3-.2.7-.2 1 0l5 3c.5.3.6.9.3 1.4-.2.4-.8.6-1.3.3l-4.5-2.7-4.5 2.7z"
        fill="rgb(192,46,29)"
      />
      <path
        d="M3.47876 12.2c-.5.3-1.1.2-1.4-.3s-.1-1.1.4-1.4l5-3c.3-.2.7-.2 1 0l5 3c.5.3.6.9.3 1.4-.3.5-.9.6-1.4.3l-4.4-2.7-4.5 2.7z"
        fill="rgba(192,46,29,0.5)"
      />
    </svg>
  );
}
