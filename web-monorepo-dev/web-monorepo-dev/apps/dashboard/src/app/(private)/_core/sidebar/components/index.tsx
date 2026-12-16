/* eslint-disable react/jsx-max-depth */
"use client";

import {
  Button,
  Dialog,
  DialogContentPrimitive,
  DialogOverlay,
  DialogPortal,
} from "@nclarity/ui";
import { Transition } from "@headlessui/react";
import { XMarkIcon } from "@heroicons/react/20/solid";
import clsx from "classnames";
import { Fragment } from "react";

import { useLayoutStore } from "@/app/(private)/_core/stores/layout";
import { SidebarContent } from "./content";

export function Sidebar(_props: { messagesLength: number }) {
  const isSidebarOpen = useLayoutStore((state) => state.sidebarOpen);
  const setSidebarOpen = useLayoutStore((state) => state.toggleSidebar);
  const sidebarCollapsed = useLayoutStore((state) => state.sidebarCollapsed);

  return (
    <Fragment>
      {/* Mobile overlay sidebar */}
      <Dialog open={isSidebarOpen} onOpenChange={setSidebarOpen}>
        <Transition.Root show={isSidebarOpen} as={Fragment}>
          <div className="fixed inset-0 flex lg:hidden">
            <DialogPortal>
              <DialogOverlay />
              <Transition.Child
                as={Fragment}
                enter="transition ease-in-out duration-300 transform"
                enterFrom="-translate-x-full"
                enterTo="translate-x-0"
                leave="transition ease-in-out duration-300 transform"
                leaveFrom="translate-x-0"
                leaveTo="-translate-x-full"
              >
                <DialogContentPrimitive
                  className="absolute top-0 z-[50] mr-16 flex h-full w-full max-w-xs flex-1 rounded-none bg-white shadow-lg"
                  data-nclarity="dialog content"
                >
                  <div className="absolute left-full top-0 flex w-16 justify-center pl-5 pt-5">
                    <Button
                      type="button"
                      variant="filled"
                      className="-m-2 p-2"
                      onClick={setSidebarOpen}
                    >
                      <span className="sr-only">Close sidebar</span>
                      <XMarkIcon
                        className="h-6 w-6 text-white"
                        aria-hidden="true"
                      />
                    </Button>
                  </div>
                  <div className="flex grow flex-col overflow-y-auto bg-white">
                    <SidebarContent isMobile />
                  </div>
                </DialogContentPrimitive>
              </Transition.Child>
            </DialogPortal>
          </div>
        </Transition.Root>
      </Dialog>

      {/* Desktop sidebar */}
      <div
        className={clsx(
          "flex shrink-0 flex-col overflow-hidden border-r border-solid border-gray-200 shadow-md transition-[width] duration-300 max-lg:hidden",
          sidebarCollapsed ? "w-16" : "w-72",
        )}
      >
        <div className="flex grow flex-col overflow-y-auto bg-white">
          <SidebarContent />
        </div>
      </div>
    </Fragment>
  );
}
