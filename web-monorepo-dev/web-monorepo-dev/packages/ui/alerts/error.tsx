import { Transition } from "@headlessui/react";
import { XCircleIcon } from "@heroicons/react/20/solid";
import { ReactNode, forwardRef } from "react";

type AlertProps = {
  heading?: ReactNode;
} & React.HTMLAttributes<HTMLDivElement>;

export const ErrorAlert = forwardRef<HTMLDivElement, AlertProps>(
  function ErrorAlert(props, ref) {
    const { heading = "There was an error", children, ...restProps } = props;

    return (
      <Transition
        show
        appear
        enter="transition-opacity duration-75"
        enterFrom="opacity-0"
        enterTo="opacity-100"
        leave="transition-opacity duration-150"
        leaveFrom="opacity-100"
        leaveTo="opacity-0"
      >
        <div
          className="mb-8 mt-4 rounded-md bg-red-50 p-4"
          {...restProps}
          ref={ref}
        >
          <div className="flex">
            <div className="flex-shrink-0">
              <XCircleIcon
                className="h-5 w-5 text-red-400"
                aria-hidden="true"
              />
            </div>
            <div className="ml-3">
              <h3 className="m-0 text-sm font-medium text-red-800">
                {heading}
              </h3>
              <div className="mt-2 text-sm text-red-700">{children}</div>
            </div>
          </div>
        </div>
      </Transition>
    );
  },
);
