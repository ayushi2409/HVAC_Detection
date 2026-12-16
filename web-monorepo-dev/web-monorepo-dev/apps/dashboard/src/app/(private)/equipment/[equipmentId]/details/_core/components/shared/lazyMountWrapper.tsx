"use client";

import clsx from "classnames";
import { useEffect, useId, useRef, useState } from "react";

interface LazyMountWrapperProps {
  children: React.ReactNode;
  threshold?: number;
  rootMargin?: string;
}

export function LazyMountWrapper({
  children,
  threshold,
  rootMargin,
}: LazyMountWrapperProps) {
  const [isMounted, setIsMounted] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => {
    const currentRef = ref.current;

    const observer = new IntersectionObserver(
      (entries, observer) => {
        const entry = entries[0];

        if (entry.isIntersecting && !isMounted) {
          setIsMounted(true);
          observer.disconnect();
        }
      },
      {
        threshold: threshold ?? 0.1,
        rootMargin: rootMargin ?? "0px",
      },
    );

    if (currentRef) {
      observer.observe(currentRef);
    }

    return () => {
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, [isMounted, threshold, rootMargin]);

  return (
    <div ref={ref} id={id} className={clsx(isMounted ? "" : "h-[500px]")}>
      {isMounted ? children : null}
    </div>
  );
}
