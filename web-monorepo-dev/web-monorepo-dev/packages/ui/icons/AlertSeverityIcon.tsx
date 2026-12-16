import { SVGProps } from "react";

export function AlertSeverityIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" {...props}>
      <path
        xmlns="http://www.w3.org/2000/svg"
        d="M1 21h22L12 2zm12-3h-2v-2h2zm0-4h-2v-4h2z"
        fill="inherit"
      />
    </svg>
  );
}
