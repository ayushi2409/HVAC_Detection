import { SVGProps } from "react";

export function ExplorerIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path
        d="M5.125 6.42 1.509 9.59l5.893 2.946L16 7.16v1.232l-8.545 5.34-6.312-3.153v4.277H16V16H0V0h1.143v8.509l4.036-3.536 2.25 2.277L13.714.964 16 3.25v1.482l-2.286-2.286L7.43 8.732 5.125 6.42Z"
        fill="currentColor"
      />
    </svg>
  );
}
