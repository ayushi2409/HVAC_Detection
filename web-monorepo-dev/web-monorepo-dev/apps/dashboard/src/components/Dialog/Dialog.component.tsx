import CloseIcon from "@mui/icons-material/Close";
import {
  DialogActionsProps,
  DialogContentProps,
  DialogProps,
  DialogTitleProps,
  IconButton,
  ModalProps,
  Dialog as MuiDialog,
  DialogActions as MuiDialogActions,
  DialogContent as MuiDialogContent,
  DialogTitle as MuiDialogTitle,
} from "@mui/material";
import React from "react";

import useStyles, { useDialogTitleStyles } from "./Dialog.styles";

type CustomDialogTitleProps = DialogTitleProps & {
  onClose: ModalProps["onClose"];
};

function DialogTitle(props: CustomDialogTitleProps) {
  const { children, onClose, ...other } = props;
  const classes = useDialogTitleStyles();

  return (
    <MuiDialogTitle className={classes.root} {...other}>
      {children}
      {onClose ? (
        <IconButton
          aria-label="close"
          className={classes.closeButton}
          size="large"
          onClick={() => onClose({}, "escapeKeyDown")}
        >
          <CloseIcon />
        </IconButton>
      ) : (
        false
      )}
    </MuiDialogTitle>
  );
}

type CustomDialogProps = DialogProps & {
  ContentProps?: DialogContentProps;
  FooterProps?: DialogActionsProps;
  TitleProps?: CustomDialogTitleProps;
  contentClasses?: DialogContentProps["classes"];
  footer?: React.ReactNode;
  title: string;
};

export default function Dialog(props: CustomDialogProps) {
  const {
    title,
    children,
    onClose: onCloseProp,
    footer,
    classes: classesProp,
    contentClasses,
    TitleProps,
    ContentProps,
    FooterProps,
    ...dialogProps
  } = props;
  const classes = useStyles();

  return (
    <MuiDialog
      aria-labelledby="customized-dialog-title"
      classes={classesProp}
      onClose={onCloseProp}
      {...dialogProps}
    >
      <DialogTitle onClose={onCloseProp} {...TitleProps}>
        {title}
      </DialogTitle>
      <MuiDialogContent
        {...ContentProps}
        dividers
        classes={{
          root: classes.dialogContent,
          ...contentClasses,
        }}
      >
        {children}
      </MuiDialogContent>

      {footer ? (
        <MuiDialogActions
          classes={{
            root: classes.dialogActions,
          }}
          {...FooterProps}
        >
          {footer}
        </MuiDialogActions>
      ) : null}
    </MuiDialog>
  );
}
