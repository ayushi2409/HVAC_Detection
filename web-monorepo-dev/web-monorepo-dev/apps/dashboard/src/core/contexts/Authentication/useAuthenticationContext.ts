"use client";

import { createContext, useContext } from "react";

import { initialAuthContextState } from "./reducers";

export const AuthenticationContext = createContext(initialAuthContextState);

AuthenticationContext.displayName = "AuthenticationContext";

export default function useAuthenticationContext() {
  const context = useContext(AuthenticationContext);

  if (typeof context === "undefined") {
    throw new Error(
      "useAuthenticationContext must be used within the AuthenticationContextProvider",
    );
  }

  return context;
}
