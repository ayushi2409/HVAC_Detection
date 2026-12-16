"use client";

import { Button, TextField } from "@nclarity/ui";
import React, { ChangeEvent, Fragment, useState } from "react";

import Dialog from "../../common/Dialog/Dialog.component";

type DeleteModalProps = {
  proceed: () => void; // called when ok button is clicked.
  cancel: () => void; // called when cancel button is clicked.
  dismiss: () => void; // called when backdrop is clicked or escaped.

  okLabel: string;
  cancelLabel: string;
  title: string;
  message: React.ReactNode;
  show: boolean;
};

export default function DeleteModal(props: DeleteModalProps) {
  const {
    okLabel = "Okay",
    cancelLabel = "Cancel",
    show = false,
    title,
    message,
    proceed,
    dismiss,
    cancel,
  } = props;
  const [text, setText] = useState("");

  return (
    <Dialog
      open={show}
      title={title}
      footer={
        <Fragment>
          <Button variant="outlined" style={{ width: "70px" }} onClick={cancel}>
            {cancelLabel}
          </Button>
          <Button
            style={{ width: "70px" }}
            disabled={text !== "DELETE"}
            onClick={proceed}
          >
            {okLabel}
          </Button>
        </Fragment>
      }
      onClose={dismiss}
    >
      <Fragment>
        {message}
        <TextField
          isRequired
          isFullWidth
          margin="dense"
          name="confirmText"
          placeholder="Type in the word 'DELETE' to confirm"
          value={text}
          className="mt-4"
          onChange={({ target }: ChangeEvent<HTMLInputElement>) =>
            setText(target.value)
          }
        />
      </Fragment>
    </Dialog>
  );
}
