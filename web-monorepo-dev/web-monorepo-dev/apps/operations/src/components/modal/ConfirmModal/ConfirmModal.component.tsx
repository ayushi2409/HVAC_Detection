import React, { Fragment } from "react";

import Button from "../../../components/common/Button";
import Dialog from "../../../components/common/Dialog/Dialog.component";

type ConfirmModalProps = {
  proceed: () => void; // called when ok button is clicked.
  cancel: () => void; // called when cancel button is clicked.
  dismiss: () => void; // called when backdrop is clicked or escaped.

  okLabel: string;
  cancelLabel: string;
  title: string;
  message: React.ReactNode;
  show: boolean;
};

export default function ConfirmModal(props: ConfirmModalProps) {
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

  return (
    <Dialog
      open={show}
      title={title}
      footer={
        <Fragment>
          <Button style={{ width: "70px" }} onClick={proceed}>
            {okLabel}
          </Button>
          <Button color="secondary" style={{ width: "70px" }} onClick={cancel}>
            {cancelLabel}
          </Button>
        </Fragment>
      }
      onClose={dismiss}
    >
      {message}
    </Dialog>
  );
}
