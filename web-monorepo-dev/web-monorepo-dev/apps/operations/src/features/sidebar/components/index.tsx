/* eslint-disable react/jsx-max-depth */
"use client";

import { Button } from "@nclarity/ui";
import { Dialog, Transition } from "@headlessui/react";
import { XMarkIcon } from "@heroicons/react/20/solid";
import clsx from "classnames";
import { Fragment } from "react";

import { layoutStore } from "../../../core/stores/layout";
import { useLayoutStore } from "../../../core/stores/useLayoutStore";
import { SidebarContent } from "./content";

export function Sidebar() {
  const layoutState = useLayoutStore();
  const { sidebarCollapsed } = layoutState;

  const setSidebarOpen = (open: boolean) =>
    layoutStore.setState((oldState) => ({
      ...oldState,
      sidebarOpen: open,
    }));

  return (
    <Fragment>
      <Transition.Root show={layoutState.sidebarOpen} as={Fragment}>
        <Dialog
          as="div"
          className="relative z-50 lg:hidden"
          onClose={setSidebarOpen}
        >
          <Transition.Child
            as={Fragment}
            enter="transition-opacity ease-linear duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="transition-opacity ease-linear duration-300"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-gray-900/20" />
          </Transition.Child>

          <div className="fixed inset-0 flex">
            <Transition.Child
              as={Fragment}
              enter="transition ease-in-out duration-300 transform"
              enterFrom="-translate-x-full"
              enterTo="translate-x-0"
              leave="transition ease-in-out duration-300 transform"
              leaveFrom="translate-x-0"
              leaveTo="-translate-x-full"
            >
              <Dialog.Panel className="relative mr-16 flex w-full max-w-xs flex-1">
                <Transition.Child
                  as={Fragment}
                  enter="ease-in-out duration-300"
                  enterFrom="opacity-0"
                  enterTo="opacity-100"
                  leave="ease-in-out duration-300"
                  leaveFrom="opacity-100"
                  leaveTo="opacity-0"
                >
                  <div className="absolute left-full top-0 flex w-16 justify-center pl-5 pt-5">
                    <Button
                      type="button"
                      variant="filled"
                      className="-m-2 p-2"
                      onClick={() => setSidebarOpen(false)}
                    >
                      <span className="sr-only">Close sidebar</span>
                      <XMarkIcon
                        className="h-6 w-6 text-white"
                        aria-hidden="true"
                      />
                    </Button>
                  </div>
                </Transition.Child>
                <div className="flex grow flex-col gap-y-5 overflow-y-auto bg-white px-6 pb-4">
                  <SidebarContent isMobile />
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </Dialog>
      </Transition.Root>
      {/* Static sidebar for desktop */}
      <div
        className={clsx(
          "hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:flex-col lg:shadow-md lg:transition-[width] lg:duration-300",
          sidebarCollapsed ? "lg:w-28" : "lg:w-72",
        )}
      >
        <div className="flex grow flex-col gap-y-5 overflow-y-auto overflow-x-hidden border-b-0 border-l-0 border-r border-t-0 border-solid border-gray-200 bg-white px-6">
          <SidebarContent />
        </div>
      </div>
    </Fragment>
  );
}
