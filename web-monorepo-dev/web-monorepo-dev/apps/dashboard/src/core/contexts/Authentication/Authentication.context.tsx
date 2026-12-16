"use client";

import React, { useState } from "react";

import { GetMeResponseData } from "../../services/auth.service";
import { UserState } from "./reducers";
import { AuthenticationContext } from "./useAuthenticationContext";

type AuthenticationProviderProps = {
  children?: React.ReactNode;
  user: GetMeResponseData;
};

export function AuthenticationContextProvider({
  children,
  user,
}: AuthenticationProviderProps): JSX.Element {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [shouldGetMe, setShouldGetMe] = useState(!Boolean(user));
  const [userState, setUserState] = useState<UserState>({
    isAuthenticated: false,
    data: user,
  });

  return (
    <AuthenticationContext.Provider
      value={{ user: userState, setState: setUserState, setShouldGetMe }}
    >
      {children}
    </AuthenticationContext.Provider>
  );
}
