"use client";

import { Toggle } from "@nclarity/ui";
import clsx from "classnames";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { useFeatureFlag } from "@/core/hooks/useFeatureFlag";
import { AddUser } from "./add";

export function ToggleHeader() {
  const pathname = usePathname();
  const thermostatIntegrationIsActive = useFeatureFlag(
    "thermostat_integration",
  );

  const getPressedState = (path: string) => pathname.includes(path);
  const isUsersPage = getPressedState("users");

  return (
    <div className="flex items-center justify-between">
      <div className="flex">
        <div className="flex items-center overflow-hidden rounded-md border border-solid border-gray-300 bg-white">
          <Link href="/account/general">
            <Toggle
              aria-label="Toggle General"
              pressed={getPressedState("general")}
              size="sm"
              className={clsx(
                "rounded-none border-r border-gray-300 px-4 py-2 text-sm font-medium",
                "text-gray-700 hover:bg-gray-100",
                "data-[state=on]:bg-[#6F2C91] data-[state=on]:text-white",
              )}
            >
              General
            </Toggle>
          </Link>

          <Link href="/account/users">
            <Toggle
              aria-label="Toggle Users"
              pressed={getPressedState("users")}
              size="sm"
              className="
                  rounded-none
                  border-r border-gray-300
                  px-4 py-2
                  text-sm
                  font-medium text-gray-700
                  hover:bg-gray-100
                  data-[state=on]:bg-[#6F2C91]
                  data-[state=on]:text-white
                "
            >
              Users
            </Toggle>
          </Link>
          {thermostatIntegrationIsActive ? (
            <Link href="/account/integrations">
              <Toggle
                aria-label="Toggle Integrations"
                pressed={getPressedState("integrations")}
                size="sm"
                className="
                  rounded-none
                  border-r border-gray-300
                  px-4 py-2
                  text-sm font-medium
                  text-gray-700
                  hover:bg-gray-100
                  data-[state=on]:bg-[#6F2C91]
                  data-[state=on]:text-white
                "
              >
                Integrations
              </Toggle>
            </Link>
          ) : null}
          <Link href="/account/support-access">
            <Toggle
              aria-label="Toggle Support Access"
              pressed={getPressedState("support-access")}
              size="sm"
              className="
                  rounded-none
                  px-4 py-2
                  text-sm font-medium
                  text-gray-700
                  hover:bg-gray-100
                  data-[state=on]:bg-[#6F2C91]
                  data-[state=on]:text-white
                "
            >
              Support Access
            </Toggle>
          </Link>
        </div>
      </div>
      {isUsersPage ? <AddUser /> : null}
    </div>
  );
}

export default ToggleHeader;
