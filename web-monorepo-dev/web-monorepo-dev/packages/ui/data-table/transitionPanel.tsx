import { Transition } from "@headlessui/react";
import clsx from "clsx";
import { Fragment, ReactNode } from "react";

type TransitionPanelProps = {
  isOpen: boolean;
  children: ReactNode;
  titlePanel: string;
};

export function TransitionPanel({
  isOpen,
  children,
  titlePanel,
}: TransitionPanelProps) {
  return (
    <Transition
      appear
      show={isOpen}
      as={Fragment}
      enter="transition ease-out duration-100"
      enterFrom="transform opacity-0 scale-95"
      enterTo="transform opacity-100 scale-100"
      leave="transition ease-in duration-75"
      leaveFrom="transform opacity-100 scale-100"
      leaveTo="transform opacity-0 scale-95"
    >
      <div
        id="columnsSelector"
        role="tabpanel"
        aria-hidden={!isOpen}
        aria-labelledby="columnsSelectorButton"
        className={clsx(
          isOpen ? "block" : "hidden",
          "z-[5] max-h-[100%] w-[calc(theme(spacing[28])*2)] overflow-y-auto rounded-md border border-solid border-gray-200 bg-gray-50 shadow-sm",
        )}
      >
        <div className=" px-6">
          <div className="my-4 flex flex-col justify-center">
            <h4 className="my-0 text-sm font-semibold text-gray-900 ">
              {titlePanel}
            </h4>
            {children}
          </div>
        </div>
      </div>
    </Transition>
  );
}
