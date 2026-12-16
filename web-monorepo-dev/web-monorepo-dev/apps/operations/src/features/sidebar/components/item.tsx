// prettier-ignore
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@nclarity/ui";
import { ChevronDownIcon } from "@heroicons/react/20/solid";
import clsx from "classnames";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { type ChildItem, NavigationItem } from "@/core/permissions/permissions";
import { useState } from "react";

export function MenuItem(props: { item: NavigationItem; collapsed?: boolean }) {
  const { item, collapsed = false } = props;
  const pathname = usePathname();
  const isCurrent = pathname === item.route;
  const [isOpen, setIsOpen] = useState(isCurrent)

  if (item.children) {
    return (
      <li>
        <Collapsible open={isOpen} onOpenChange={setIsOpen}>
          <CollapsibleTrigger asChild>
            <button
              type="button"
              title={collapsed ? item.title : undefined}
              className={clsx(
                "hover:text-brand-600 bg-transparent text-black/80 hover:bg-gray-50",
                "group flex w-full items-center rounded-md border-none px-3 py-2 text-sm",
                collapsed ? "justify-center" : "justify-between",
                "active:outline-brand-500 focus:outline-brand-500 font-semibold leading-6 no-underline hover:cursor-pointer",
              )}
            >
              <div className={clsx("flex items-center", collapsed ? "" : "gap-x-3")}>
                <item.Icon
                  aria-hidden="true"
                  className={clsx(
                    "group-hover:stroke-brand-600 stroke-black/80 fill-none",
                    "h-6 w-6 shrink-0",
                  )}
                />
                {collapsed ? null : item.title}
              </div>
              {collapsed ? null : (
                <ChevronDownIcon
                  className={clsx(
                    isCurrent
                      ? "fill-brand-600"
                      : "group-hover:fill-brand-600 fill-black/80",
                    "h-6 w-6 shrink-0 transition-all duration-200 transform",
                    isOpen ? "rotate-180" : "",
                  )}
                />
              )}
            </button>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <ul className="ml-8 my-2 flex flex-1 list-none flex-col space-y-1 p-0">
              {item.children.map((item) => (
                <ChildItem key={item.id} item={item} collapsed={collapsed} />
              ))}
            </ul>
          </CollapsibleContent>
        </Collapsible>
      </li>
    );
  }

  return <ChildItem item={item} collapsed={collapsed} />;
}

function ChildItem(props: {
  item: NavigationItem | ChildItem;
  collapsed?: boolean;
}) {
  const { item, collapsed = false } = props;
  const pathname = usePathname();
  const isCurrent = pathname === item.route;

  return (
    <li>
      <Link
        data-active={isCurrent ? "active" : undefined}
        href={item.route}
        aria-selected={isCurrent}
        title={collapsed ? item.title : undefined}
        className={clsx(
          isCurrent
            ? "text-brand-600 bg-gray-50"
            : "hover:text-brand-600 text-black/80 hover:bg-gray-50",
          "active:outline-brand-500 focus:outline-brand-500 group flex rounded-md py-2 text-sm font-semibold leading-6 no-underline",
          collapsed ? "justify-center px-0" : "gap-x-3 px-4",
        )}
      >
        {/* @ts-expect-error - is verifying that icon exists */}
        {item.Icon ? (
          // @ts-expect-error - is verifying that icon exists
          <item.Icon
            aria-hidden="true"
            className={clsx(
              isCurrent
                ? "stroke-brand-600 text-brand-600"
                : "group-hover:stroke-brand-600 stroke-black/80",
              "h-6 w-6 shrink-0",
            )}
          />
        ) : null}
        {collapsed ? null : item.title}
      </Link>
    </li>
  );
}
