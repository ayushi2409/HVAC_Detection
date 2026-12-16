import React, { useRef } from "react";

//This only because the hook useRef can't be used inside a callback function
export function useDynamicRefs() {
  const refs = useRef<{ [key: string]: React.RefObject<never> }>({});
  const getRef = (id: string) => {
    if (!refs.current[id]) {
      refs.current[id] = React.createRef();
    }

    return refs.current[id];
  };

  return getRef;
}
