import React from "react";

export const GroupInputContext = React.createContext<{
  groupIndex: number;
  setIndex: number;
}>({ groupIndex: 0, setIndex: 0 });
GroupInputContext.displayName = "GroupInputContext";

export function useGroupInputContext() {
  const context = React.useContext(GroupInputContext);

  if (typeof context === "undefined") {
    throw new Error(
      "useGroupInputContext must be used within the GroupInputProvider",
    );
  }

  return context;
}
