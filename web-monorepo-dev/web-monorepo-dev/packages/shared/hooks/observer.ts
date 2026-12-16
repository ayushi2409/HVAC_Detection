"use client";

import { useEffect, useRef, useState } from "react";

export function useIntersectionObserver<T extends HTMLElement>(
  callback: () => void,
  options?: IntersectionObserverInit,
): React.RefObject<T> {
  const targetRef = useRef<T>(null);
  const [hasIntersected, setHasIntersected] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !hasIntersected) {
        setHasIntersected(true);
        callback();
      }
    }, options);

    if (targetRef.current) {
      const element = targetRef.current;

      const rect = element.getBoundingClientRect();
      const isVisible =
        rect.top < window.innerHeight &&
        rect.bottom > 0 &&
        rect.left < window.innerWidth &&
        rect.right > 0;

      if (isVisible && !hasIntersected) {
        setHasIntersected(true);
        callback();
      } else {
        observer.observe(element);
      }
    }

    return () => observer.disconnect();
  }, [callback, hasIntersected, options]);

  return targetRef;
}
