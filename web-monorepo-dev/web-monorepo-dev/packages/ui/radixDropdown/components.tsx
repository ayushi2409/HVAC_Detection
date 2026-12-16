import { Bars3Icon, EllipsisVerticalIcon } from "@heroicons/react/24/solid";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import clsx from "clsx";
import React from "react";

interface MenuItem {
  label: string;
  onClick?: () => void;
  icon?: React.ReactNode;
  disabled?: boolean;
}

interface DropdownProps {
  items: MenuItem[];
  trigger?: React.ReactNode;
  hamburger?: boolean;
}

export function RadixDropdown({ items, trigger, hamburger }: DropdownProps) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        {trigger ||
          (hamburger ? (
            <button
              className="inline-flex h-[35px] w-[35px] items-center justify-center border-none bg-white text-violet-700 shadow-md"
              type="button"
              aria-label="Customise options"
            >
              <Bars3Icon />
            </button>
          ) : (
            <EllipsisVerticalIcon className="h-6 w-6" />
          ))}
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          className="z-50 min-w-[150px] rounded-md border bg-white p-1 shadow-md"
          align="end"
          sideOffset={5}
        >
          {items
            .sort((itemsA, itemB) => itemsA.label.localeCompare(itemB.label))
            .map((item, index) => (
              <DropdownMenu.Item
                key={index}
                disabled={item.disabled}
                className={clsx(
                  "flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-sm",
                  item.disabled
                    ? "cursor-not-allowed text-gray-400"
                    : "hover:bg-gray-100",
                )}
                onSelect={item.onClick}
              >
                {item.icon}
                {item.label}
              </DropdownMenu.Item>
            ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
