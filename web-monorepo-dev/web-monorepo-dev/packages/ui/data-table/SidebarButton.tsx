import { ViewColumnsIcon } from "@heroicons/react/20/solid";
import clsx from "clsx";

type SidebarButtonProps = {
  isOpen: boolean;
  onClick: () => void;
  buttonLabel: string;
  srLabel: string;
  Icon?: React.ForwardRefExoticComponent<
    Omit<React.SVGProps<SVGSVGElement>, "ref">
  >;
};

export function SidebarButton({
  isOpen,
  onClick,
  buttonLabel,
  srLabel,
  Icon,
}: SidebarButtonProps) {
  return (
    <button
      type="button"
      role="tab"
      id="columnsSelectorButton"
      aria-expanded={isOpen}
      aria-controls="columnsSelector"
      className={clsx(
        isOpen ? "bg-gray-200" : "bg-white",
        "flex min-h-[calc(theme(spacing[4])*8)] w-full appearance-none flex-col items-center",
        "justify-center rounded-tr-md border-0 border-b border-solid border-gray-200",
        "p-1.5 shadow-none hover:cursor-pointer hover:bg-gray-200",
        "transition-all duration-200 ease-in-out",
      )}
      onClick={onClick}
    >
      <span className="sr-only">{srLabel}</span>
      {Icon ? (
        <Icon className="h-5 w-5 text-gray-900" />
      ) : (
        <ViewColumnsIcon className="h-5 w-5 text-gray-900" aria-hidden="true" />
      )}
      <span className="vertical-lr mt-2 text-base font-semibold leading-6 text-gray-900">
        {buttonLabel}
      </span>
    </button>
  );
}
