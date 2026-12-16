"use client";

import { Provider as ReduxProvider } from "react-redux";

import { OpsUserAttributes } from "../../../core/types";
import setUpStore from "../../../redux/store";

export default function ProfileProvider({
  children,
  profile,
}: {
  children: React.ReactNode;
  profile: OpsUserAttributes;
}) {
  const initialState = {
    loggingIn: false,
    loggedIn: true,
    statusText: "",
    user: profile,
  };

  return (
    <ReduxProvider
      store={setUpStore({
        authentication: initialState,
      })}
    >
      {children}
    </ReduxProvider>
  );
}
