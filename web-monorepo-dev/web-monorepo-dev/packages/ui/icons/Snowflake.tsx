import React, { SVGProps } from "react";

export function SnowflakeIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      width="24"
      height="32"
      viewBox="0 0 24 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path d="M0 27.68H24V3.68H0V27.68Z" fill="#0A0A0A" />
    </svg>
  );
}
