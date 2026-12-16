"use client";

import React, {
  ForwardedRef,
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

type VirtualizedListProps<T> = {
  items: T[];
  itemHeight: number; // Height of each item
  containerHeight: number; // Visible height of the list
  renderItem: (item: T, index: number) => React.ReactNode;
};

const VirtualizedList = forwardRef(
  <T,>(
    { items, itemHeight, containerHeight, renderItem }: VirtualizedListProps<T>,
    ref: ForwardedRef<HTMLDivElement>,
  ) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const [startIndex, setStartIndex] = useState(0);

    const visibleItemCount = Math.ceil(containerHeight / itemHeight);
    const buffer = 5; // Add extra items above and below the viewport
    const totalHeight = items.length * itemHeight;

    const handleScroll = useCallback(() => {
      const scrollTop = containerRef.current?.scrollTop || 0;
      const newStartIndex = Math.min(
        Math.floor(scrollTop / itemHeight),
        items.length - visibleItemCount, // Ensure it doesn't exceed the list bounds
      );

      setStartIndex(newStartIndex);
    }, [itemHeight, items.length, visibleItemCount]);

    useEffect(() => {
      const container = containerRef.current;

      container?.addEventListener("scroll", handleScroll);

      return () => {
        container?.removeEventListener("scroll", handleScroll);
      };
    }, [handleScroll]);

    const visibleItems = items.slice(
      Math.max(0, startIndex - buffer),
      Math.min(items.length, startIndex + visibleItemCount + buffer),
    );

    const offsetY = Math.max(0, startIndex - buffer) * itemHeight;

    return (
      <div
        ref={containerRef}
        style={{
          height: containerHeight,
          overflowY: "auto",
          position: "relative",
        }}
      >
        <div
          ref={ref}
          style={{
            height: totalHeight,
            position: "relative",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: offsetY,
              left: 0,
              right: 0,
            }}
          >
            {visibleItems.map((item, index) =>
              renderItem(item, index + Math.max(0, startIndex - buffer)),
            )}
          </div>
        </div>
      </div>
    );
  },
);

VirtualizedList.displayName = "VirtualizedList";

export { VirtualizedList };
