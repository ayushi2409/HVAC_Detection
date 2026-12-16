"use client";

import { Bars3Icon } from "@heroicons/react/24/solid";
import { DropdownMenuTrigger } from "@radix-ui/react-dropdown-menu";
import { useEffect, useRef, useState } from "react";

import { IconButton } from "../button/icon";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
} from "../dropdown/components";

export type ChartSkeletonProps = React.HTMLAttributes<HTMLDivElement> & {
  title?: string;
  TimeSelector: React.ReactNode;
  children: React.ReactNode;
  onDownload?: () => void;
  onShowTable?: () => void;
  onFullScreen?: (open: boolean) => void;
};

/**
 *
 *
 * @param props
 * @returns
 */
export function ChartSkeleton(props: ChartSkeletonProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const {
    children,
    title,
    TimeSelector,
    onDownload,
    onShowTable,
    onFullScreen,
  } = props;
  const showTableRef = useRef(false);
  const [isFullScreen, setIsFullScreen] = useState(false);

  if (!TimeSelector) {
    throw new Error("TimeSelector is required");
  }

  if (!children) {
    throw new Error("Children are required");
  }

  const handleFullscreenChange = () => {
    if (!containerRef.current) return;

    containerRef.current.requestFullscreen();
  };

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;

    const internalHandleFullScreenChange = () => {
      const isFull = document.fullscreenElement === container;

      onFullScreen?.(isFull);
      setIsFullScreen(isFull);
    };

    container.addEventListener(
      "fullscreenchange",
      internalHandleFullScreenChange,
    );

    return () => {
      container.removeEventListener(
        "fullscreenchange",
        internalHandleFullScreenChange,
      );
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={containerRef} className="w-full space-y-4 bg-white">
      <div className="grid grid-cols-12 items-center justify-between gap-4 px-4 py-2">
        <h3 className="col-span-3 m-0 text-base font-bold text-gray-900">
          {title ?? "Chart"}
        </h3>
        <div className="col-span-9 flex items-center justify-end space-x-2">
          {TimeSelector}
          {!isFullScreen ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <IconButton
                  className="z-10 inline-block bg-white"
                  variant="outlined"
                  aria-label="Open chart options"
                >
                  <Bars3Icon className="h-6 w-6" />
                </IconButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                {onShowTable ? (
                  <DropdownMenuItem
                    onClick={() => {
                      showTableRef.current = !showTableRef.current;
                      onShowTable();
                    }}
                  >
                    {showTableRef.current ? "Hide" : "Show"} data table
                  </DropdownMenuItem>
                ) : null}
                {onDownload ? (
                  <DropdownMenuItem onClick={onDownload}>
                    Download image
                  </DropdownMenuItem>
                ) : null}
                <DropdownMenuItem onClick={handleFullscreenChange}>
                  View full screen
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null}
        </div>
      </div>

      {children}
    </div>
  );
}
