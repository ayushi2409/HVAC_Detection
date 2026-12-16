import { TextField } from "@mui/material";
import { ChangeEvent, Fragment, useState } from "react";

import Dialog from "../Dialog/Dialog.component";
import Button from "../common/Button";

type DeleteModalProps = {
  cancel: () => void;
  cancelLabel: string;
  dismiss: () => void;
  message: React.ReactNode;
  okLabel: string;
  proceed: () => void;
  show: boolean;
  title: string;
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
      keepMounted={false}
      footer={
        <Fragment>
          <Button
            style={{ width: "70px" }}
            disabled={text !== "DELETE"}
            onClick={proceed}
          >
            {okLabel}
          </Button>
          <Button color="secondary" style={{ width: "70px" }} onClick={cancel}>
            {cancelLabel}
          </Button>
        </Fragment>
      }
      onClose={dismiss}
    >
      <Fragment>
        {message}
        <div>
          <TextField
            required
            variant="outlined"
            size="small"
            name="confirmText"
            label="Type in the word 'DELETE' to confirm"
            value={text}
            classes={{
              root: "mt-3 w-full",
            }}
            onChange={({ target }: ChangeEvent<HTMLInputElement>) =>
              setText(target.value)
            }
          />
        </div>
      </Fragment>
    </Dialog>
  );
}
