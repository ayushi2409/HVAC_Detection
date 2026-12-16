"use client";

import { Close as CloseIcon } from "@mui/icons-material/";
import { Alert, IconButton, Snackbar } from "@mui/material";
import React, { useState } from "react";

import {
  FeedbackMessagesContext,
  SetFeedbackMessagesStateFunction,
  initialFeedbackMessagesContextState,
} from "./useFeedbackMessageContext";

export default function FeedbackMessagesProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [feedbackMessagesState, setFeedbackMessagesState] = useState(
    initialFeedbackMessagesContextState,
  );

  const handleClose = () =>
    setFeedbackMessagesState(initialFeedbackMessagesContextState);
  const updateMessageState: SetFeedbackMessagesStateFunction = (values) => {
    setFeedbackMessagesState(initialFeedbackMessagesContextState);
    setFeedbackMessagesState(values);
  };

  // ...

  return (
    <FeedbackMessagesContext.Provider
      value={{
        feedbackMessagesState,
        setFeedbackMessagesState: updateMessageState,
      }}
    >
      <Snackbar
        open={feedbackMessagesState.open}
        autoHideDuration={5000}
        anchorOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
        action={[
          <IconButton
            key="close"
            aria-label="close"
            color="inherit"
            size="large"
            onClick={handleClose}
          >
            <CloseIcon className="text-base" />
          </IconButton>,
        ]}
        onClose={handleClose}
      >
        <Alert
          severity={feedbackMessagesState.variant}
          sx={{ width: "100%" }}
          variant="filled"
          elevation={6}
          onClose={handleClose}
        >
          {feedbackMessagesState.message}
        </Alert>
      </Snackbar>
      {children}
    </FeedbackMessagesContext.Provider>
  );
}
