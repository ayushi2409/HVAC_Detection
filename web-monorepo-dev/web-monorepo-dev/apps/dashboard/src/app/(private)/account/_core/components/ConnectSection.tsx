import { Button } from "@nclarity/ui";
import { Cog6ToothIcon, PlusIcon } from "@heroicons/react/24/outline";
import React, { ReactNode } from "react";

type IProps = {
  title: string;
  desc: string;
  handleClick: () => void;
  icon?: ReactNode;
  disabled?: boolean;
  onManage?: () => void;
};

export function ConnectSection({
  title,
  desc,
  handleClick,
  disabled,
  icon,
  onManage,
}: IProps) {
  return (
    <div className="rounded-lg border-2 border-solid border-gray-100 bg-white p-4">
      <div className="flex items-center">
        <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-lg bg-gray-100 text-2xl">
          {icon}
        </div>
        <div className="ml-4 flex flex-col justify-center">
          <h6 className="mb-1 mt-0 text-sm font-medium"> {title} </h6>
          <p className="m-0 text-sm text-gray-500">{desc}</p>
        </div>
        <div className="ml-auto flex items-center gap-5">
          {onManage ? (
            <React.Fragment>
              <span className="text-sm font-medium text-green-600">
                Connected
              </span>
              <Button type="button" variant="outlined" onClick={onManage}>
                <Cog6ToothIcon className="h-5 w-4" /> Manage
              </Button>
            </React.Fragment>
          ) : (
            <Button type="button" disabled={disabled} onClick={handleClick}>
              <PlusIcon className="h-4 w-4" /> Connect
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
