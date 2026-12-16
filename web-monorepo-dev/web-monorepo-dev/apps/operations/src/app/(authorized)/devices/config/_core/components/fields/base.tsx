import { IconButton } from "@nclarity/ui";
import { PencilSquareIcon } from "@heroicons/react/24/solid";
import { DeviceInitialConfig } from "@nclarityai/contracts";
import React from "react";

type Props = {
  value: string | number;
  path: keyof DeviceInitialConfig;
  children: (
    shouldEdit: boolean,
    setShouldEdit: (value: boolean) => void,
  ) => React.ReactNode;
};

export function DeviceConfigDefinitionData(props: Props) {
  const { value, path, children } = props;
  const [shouldEdit, setShouldEdit] = React.useState(false);

  if (!shouldEdit) {
    return (
      <dd className="mt-1 flex items-center justify-between leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
        <span // eslint-disable-next-line jsx-a11y/no-noninteractive-element-to-interactive-role
          role="button"
          aria-label={`Edit ${path}`}
          tabIndex={0}
          onClick={() => setShouldEdit(true)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              setShouldEdit(true);
            }
          }}
        >
          {value}
        </span>
        <IconButton
          variant="outlined"
          onClick={() => setShouldEdit(!shouldEdit)}
        >
          <PencilSquareIcon className="h-4 w-4" />
        </IconButton>
      </dd>
    );
  }

  return (
    <dd className="mt-1 leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
      {typeof children === "function"
        ? children(shouldEdit, setShouldEdit)
        : children}
    </dd>
  );
}
