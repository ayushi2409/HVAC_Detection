"use client";

import { createContext, useContext } from "react";

export type FeedbackMessagesContextState = {
  message: string;
  open: boolean;
  variant: "error" | "info" | "warning" | "success";
};

export const initialFeedbackMessagesContextState: FeedbackMessagesContextState =
  {
    message: "",
    variant: "info",
    open: false,
  };

export type SetFeedbackMessagesStateFunction = React.Dispatch<
  React.SetStateAction<FeedbackMessagesContextState>
>;

export const setInitialFeedbackMessagesState: SetFeedbackMessagesStateFunction =
  (prevState) => ({
    ...prevState,
  });

export const FeedbackMessagesContext = createContext({
  feedbackMessagesState: initialFeedbackMessagesContextState,
  setFeedbackMessagesState: setInitialFeedbackMessagesState,
});

FeedbackMessagesContext.displayName = "FeedbackMessagesContext";

export function useFeedbackMessagesContext() {
  const context = useContext(FeedbackMessagesContext);

  if (typeof context === "undefined") {
    throw new Error(
      "useFeedbackMessagesContext must be used within the FeedbackMessagesProvider",
    );
  }

  return context;
}
