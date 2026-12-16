import { SVGProps } from "react";

export function DeviceTypeIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M15.095 10.198v4.822H6.03v-.97h8.162V7.21h-.915v5.86H4.21v-.96h-.904v1.94h1.809V16H16v-5.802h-.905Z"
        fill="currentColor"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="m3.412 7.161-.953-.417L5.543 4.28l.642.727-2.773 2.154Z"
        fill="currentColor"
      />
      <path
        d="M11.555 1H1v10.653h10.555V1Z"
        stroke="currentColor"
        strokeMiterlimit="10"
      />
      <path d="M3.413 6.744H2.45v4.511h.963V6.744Z" fill="currentColor" />
      <path
        d="M6.866 5.356a1.35 1.35 0 0 0 1.342-1.358A1.35 1.35 0 0 0 6.866 2.64a1.35 1.35 0 0 0-1.343 1.358c0 .75.601 1.358 1.343 1.358Z"
        stroke="currentColor"
        strokeMiterlimit="10"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="m11.204 5.046.769.621-3.016 2.63-.652-.757 2.9-2.494Z"
        fill="currentColor"
      />
      <path
        d="M7.488 10.198A1.35 1.35 0 0 0 8.831 8.84 1.35 1.35 0 0 0 7.488 7.48 1.35 1.35 0 0 0 6.146 8.84c0 .75.601 1.358 1.342 1.358Z"
        stroke="currentColor"
        strokeMiterlimit="10"
      />
    </svg>
  );
}
