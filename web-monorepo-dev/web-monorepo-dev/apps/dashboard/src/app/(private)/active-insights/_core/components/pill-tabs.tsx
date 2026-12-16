"use client";

import { cn } from "@nclarity/ui/utils";
import type { ElementType, KeyboardEvent, ReactNode } from "react";

export type TabConfig<TabId extends string> = {
  id: TabId;
  label: string;
  icon?: ElementType;
  count?: number;
};

export function tabId(prefix: string, id: string) {
  return `${prefix}-tab-${id}`;
}

export function panelId(prefix: string, id: string) {
  return `${prefix}-panel-${id}`;
}

type PillTabsProps<TabId extends string> = {
  tabs: readonly TabConfig<TabId>[];
  active: TabId;
  onChange: (tab: TabId) => void;
  ariaLabel: string;
  idPrefix: string;
  trailing?: ReactNode;
};

export function PillTabs<TabId extends string>(props: PillTabsProps<TabId>) {
  const { tabs, active, onChange, ariaLabel, idPrefix, trailing } = props;

  function focusTab(id: TabId) {
    onChange(id);
    document.getElementById(tabId(idPrefix, id))?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const currentIndex = tabs.findIndex((tab) => tab.id === active);

    if (currentIndex === -1) {
      return;
    }

    let nextIndex: number | null = null;

    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = (currentIndex + 1) % tabs.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = tabs.length - 1;
    }

    if (nextIndex === null) {
      return;
    }

    event.preventDefault();
    focusTab(tabs[nextIndex].id);
  }

  return (
    <div className="flex items-center gap-2">
      <div
        role="tablist"
        aria-label={ariaLabel}
        className="flex flex-1 flex-wrap items-center gap-1"
      >
        {tabs.map((tab) => {
          const isActive = tab.id === active;
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              id={tabId(idPrefix, tab.id)}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={panelId(idPrefix, tab.id)}
              tabIndex={isActive ? 0 : -1}
              className={cn(
                "focus-visible:ring-brand/30 inline-flex items-center gap-1.5 rounded-full border-0 px-3 py-1.5 text-xs font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-offset-1",
                isActive
                  ? "bg-brand text-white shadow-sm"
                  : "hover:bg-brand/5 bg-transparent text-black/55 hover:text-black/80",
              )}
              onKeyDown={handleKeyDown}
              onClick={() => onChange(tab.id)}
            >
              {Icon ? (
                <Icon
                  aria-hidden
                  className={cn(
                    "h-4 w-4 shrink-0",
                    isActive ? "text-white" : "text-black/45",
                  )}
                />
              ) : null}
              <span>
                {tab.label}
                {tab.count !== undefined ? ` (${tab.count})` : ""}
              </span>
            </button>
          );
        })}
      </div>
      {trailing}
    </div>
  );
}
