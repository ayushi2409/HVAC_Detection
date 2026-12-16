import { cn } from "../utils";

export function BuildingIconFigma({
  className,
  ...props
}: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("text-[#652C90]", className)}
      {...props}
    >
      <g clipPath="url(#clip0_609_6932)">
        <path
          d="M4 14.6667V2.66668C4 2.31305 4.14048 1.97392 4.39052 1.72387C4.64057 1.47382 4.97971 1.33334 5.33333 1.33334H10.6667C11.0203 1.33334 11.3594 1.47382 11.6095 1.72387C11.8595 1.97392 12 2.31305 12 2.66668V14.6667H4Z"
          stroke="currentColor"
          strokeWidth={1.33333}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M4.0026 8H2.66927C2.31565 8 1.97651 8.14048 1.72646 8.39052C1.47641 8.64057 1.33594 8.97971 1.33594 9.33333V13.3333C1.33594 13.687 1.47641 14.0261 1.72646 14.2761C1.97651 14.5262 2.31565 14.6667 2.66927 14.6667H4.0026"
          stroke="currentColor"
          strokeWidth={1.33333}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M12 6H13.3333C13.687 6 14.0261 6.14048 14.2761 6.39052C14.5262 6.64057 14.6667 6.97971 14.6667 7.33333V13.3333C14.6667 13.687 14.5262 14.0261 14.2761 14.2761C14.0261 14.5262 13.687 14.6667 13.3333 14.6667H12"
          stroke="currentColor"
          strokeWidth={1.33333}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M6.66406 4H9.33073"
          stroke="currentColor"
          strokeWidth={1.33333}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M6.66406 6.66666H9.33073"
          stroke="currentColor"
          strokeWidth={1.33333}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M6.66406 9.33334H9.33073"
          stroke="currentColor"
          strokeWidth={1.33333}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M6.66406 12H9.33073"
          stroke="currentColor"
          strokeWidth={1.33333}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <defs>
        <clipPath id="clip0_609_6932">
          <rect width={16} height={16} fill="white" />
        </clipPath>
      </defs>
    </svg>
  );
}
