"use client";

import { Button } from "@nclarity/ui";
import { Menu, Transition } from "@headlessui/react";
import {
  ArrowLeftStartOnRectangleIcon,
  Bars3Icon,
  ChevronDownIcon,
  UserCircleIcon,
} from "@heroicons/react/24/outline";
import { useQuery } from "@tanstack/react-query";
import clsx from "classnames";
import LogRocket from "logrocket";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Fragment, useEffect } from "react";

import { clearAuthCookie } from "@/core/auth-cookie";
import AuthService from "@/core/services/auth.client";
import { env } from "@/env/client";
import { layoutStore } from "../../../core/stores/layout";
import { useUserStore } from "../../../core/stores/useUserStore";

const userNavigation = [
  {
    href: "/profile",
    name: "My Profile",
    Icon: UserCircleIcon,
  },
];

export function Topbar() {
  const userState = useUserStore();
  const router = useRouter();

  useQuery({
    queryKey: ["getMe"],
    queryFn: () => AuthService.getMe(),
    refetchInterval: 10000,
    onSuccess: (res) => {
      if (res?.data?.deleted) {
        handleLogout();
      }
    },
  });

  useEffect(() => {
    if (env.NEXT_PUBLIC_ENV !== "development" && userState.isAuthenticated) {
      LogRocket.identify(`${userState.data.id}`, {
        name: userState.data.displayName,
        email: userState.data.email,
      });
    }

    return () => {
      if (env.NEXT_PUBLIC_ENV !== "development") {
        LogRocket.startNewSession();
        LogRocket.identify("");
      }
    };
  }, [
    userState.isAuthenticated,
    userState.data?.id,
    userState.data?.displayName,
    userState.data?.email,
  ]);

  const handleLogout = () => {
    // Clear via the shared helper so the delete carries the same
    // name/path/domain the sign-in wrote — this previously removed a
    // differently-named cookie and the real session cookie survived logout.
    clearAuthCookie();
    router.push("/auth/login");

    localStorage.removeItem("current_user");
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
  };

  return (
    <div className="sticky top-0 z-10 w-full">
      <div className="bg-brand-500 sticky top-0 z-40 flex h-16 shrink-0 items-center justify-between gap-x-4 border-b border-l-0 border-r-0 border-t-0 border-b-gray-200  px-4 shadow-md sm:gap-x-6 sm:px-6 lg:px-8">
        <button
          type="button"
          className="hover:bg-brand-700 -m-2.5 rounded-sm border-0 bg-transparent p-2.5 text-white transition-colors hover:cursor-pointer lg:hidden"
          onClick={() =>
            layoutStore.setState((oldState) => ({
              ...oldState,
              sidebarOpen: !oldState.sidebarOpen,
            }))
          }
        >
          <span className="sr-only">Open sidebar</span>
          <Bars3Icon className="h-6 w-6" aria-hidden="true" />
        </button>
        <div className="flex flex-1 justify-end gap-x-4 self-stretch lg:gap-x-6">
          <div className="flex items-center gap-x-4 lg:gap-x-6">
            {userState.isAuthenticated ? (
              <Fragment>
                {/* Separator */}
                <Menu as="div" className="relative">
                  <Menu.Button
                    className="-m-1.5 flex items-center p-1.5 shadow-none"
                    as={Button}
                  >
                    <span className="sr-only">Open user menu</span>
                    <UserCircleIcon
                      className="h-5 w-5 text-white"
                      aria-hidden="true"
                    />
                    <span className="hidden lg:flex lg:items-center">
                      <span
                        className="ml-2 text-sm font-semibold leading-6 text-white"
                        aria-hidden="true"
                      >
                        {userState.data.displayName}
                      </span>
                      <ChevronDownIcon
                        className="ml-2 h-5 w-5 text-white"
                        aria-hidden="true"
                      />
                    </span>
                  </Menu.Button>
                  <Transition
                    as={Fragment}
                    enter="transition ease-out duration-100"
                    enterFrom="transform opacity-0 scale-95"
                    enterTo="transform opacity-100 scale-100"
                    leave="transition ease-in duration-75"
                    leaveFrom="transform opacity-100 scale-100"
                    leaveTo="transform opacity-0 scale-95"
                  >
                    <Menu.Items className="absolute right-0 z-10 mt-2.5 w-44 origin-top-right rounded-md bg-white py-2 shadow-lg ring-1 ring-gray-900/5 focus:outline-none">
                      {userNavigation.map((item) => (
                        <Menu.Item key={item.name}>
                          {({ active }) => (
                            <Link
                              href={item.href}
                              className={clsx(
                                active ? "bg-gray-100" : "",
                                "justify-left flex items-center gap-x-3 space-y-2 no-underline",
                                "px-4 py-2 text-base leading-6 text-gray-900",
                              )}
                            >
                              <item.Icon className="h-5 w-5 text-gray-900" />
                              {item.name}
                            </Link>
                          )}
                        </Menu.Item>
                      ))}
                      <div className="border-t border-solid border-gray-200" />
                      <Menu.Item key="logout" as="div">
                        {({ active }) => (
                          <button
                            type="button"
                            className={clsx(
                              active ? "bg-gray-100" : "",
                              "justify-left flex w-full items-center gap-x-3 space-y-2 border-none bg-transparent no-underline hover:cursor-pointer hover:bg-gray-50",
                              "px-4 py-2 text-base leading-6 text-gray-900",
                            )}
                            onClick={handleLogout}
                          >
                            <ArrowLeftStartOnRectangleIcon className="h-5 w-5 rotate-180 text-gray-900" />
                            Logout
                          </button>
                        )}
                      </Menu.Item>
                    </Menu.Items>
                  </Transition>
                </Menu>
              </Fragment>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
