"use client";

import {
  Button,
  Command,
  CommandGroup,
  CommandItem,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@nclarity/ui";
import { Transition } from "@headlessui/react";
import {
  ArrowLeftStartOnRectangleIcon,
  ChevronDownIcon,
  Cog6ToothIcon,
  UserCircleIcon,
} from "@heroicons/react/24/solid";
import { useQueryClient } from "@tanstack/react-query";
import clsx from "classnames";
import LogRocket from "logrocket";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Fragment, useEffect, useState } from "react";

import useAuthenticationContext from "@/core/contexts/Authentication/useAuthenticationContext";
import { GetMeResponseData } from "@/core/services/auth.service";
import { env } from "@/env/client";
import { appInsights } from "@/tooling/AppInsights";
import { removeTokenCookie } from "@/utils/cookie";

const userNavigation = [
  {
    href: "/profile",
    name: "My Profile",
    Icon: UserCircleIcon,
  },
  {
    href: "/account/general",
    name: "Account settings",
    Icon: Cog6ToothIcon,
    featureFlag: "thermostat_integration",
  },
];

export function UserMenu(props: { user: GetMeResponseData }) {
  const { user } = props;

  const { setState } = useAuthenticationContext();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const canInitLogRocket =
    env.NEXT_PUBLIC_MODE === "production" || env.NEXT_PUBLIC_MODE === "staging";

  useEffect(() => {
    if (canInitLogRocket) {
      LogRocket.identify(`${user.id}`, {
        name: user.displayName,
        email: user.email,
      });
    }

    return () => {
      if (canInitLogRocket) {
        LogRocket.identify("");
      }
    };
  }, [user.id, user.displayName, user.email, canInitLogRocket]);

  const handleLogout = () => {
    localStorage.clear();
    removeTokenCookie();
    queryClient.removeQueries();
    appInsights.clearAuthenticatedUserContext();
    sessionStorage.clear();
    setState({
      isAuthenticated: false,
      data: null,
    });

    if (canInitLogRocket) {
      LogRocket.startNewSession();
      LogRocket.identify("");
    }

    router.push("/login");
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          role="combobox"
          aria-expanded={open}
          className="flex items-center justify-between p-1.5 text-sm font-semibold leading-6 text-white shadow-none sm:min-w-[200px]"
        >
          <span className="sr-only">Open user menu</span>
          <UserCircleIcon className="h-5 w-5 text-white" aria-hidden="true" />
          <span className="ml-2 hidden sm:visible sm:inline-block">
            {user.displayName}
            {" | "}
            {user.account.companyName}
          </span>
          <ChevronDownIcon
            className="ml-2 hidden h-5 w-5 text-white sm:visible sm:inline-block"
            aria-hidden="true"
          />
        </Button>
      </PopoverTrigger>
      <Transition
        as={Fragment}
        show={open}
        enter="transition ease-out duration-100"
        enterFrom="transform opacity-0 scale-95"
        enterTo="transform opacity-100 scale-100"
        leave="transition ease-in duration-75"
        leaveFrom="transform opacity-100 scale-100"
        leaveTo="transform opacity-0 scale-95"
      >
        <PopoverContent className="w-[200px] bg-white p-0">
          <Command>
            <CommandGroup>
              {userNavigation.map((item) => {
                return (
                  <CommandItem key={item.name}>
                    <Link
                      href={item.href}
                      className={clsx(
                        "justify-left flex w-full items-center gap-x-3 space-y-2 rounded-sm no-underline hover:bg-gray-100",
                        "px-4 py-2 text-base leading-6 text-gray-900",
                      )}
                      onClick={() => setOpen(false)}
                    >
                      <item.Icon className="h-5 w-5 fill-black/70" />
                      {item.name}
                    </Link>
                  </CommandItem>
                );
              })}
              <div className="border-t border-solid border-gray-200" />
              <CommandItem key="logout">
                <button
                  type="button"
                  className={clsx(
                    "justify-left flex w-full items-center gap-x-3 space-y-2 rounded-sm border-none bg-transparent no-underline hover:cursor-pointer hover:bg-gray-100",
                    "px-4 py-2 text-base leading-6 text-gray-900",
                  )}
                  onClick={handleLogout}
                >
                  {/* eslint-disable-next-line */}
                  <ArrowLeftStartOnRectangleIcon className="h-5 w-5 rotate-180 fill-black/70" />
                  Logout
                </button>
              </CommandItem>
            </CommandGroup>
          </Command>
        </PopoverContent>
      </Transition>
    </Popover>
  );
}
