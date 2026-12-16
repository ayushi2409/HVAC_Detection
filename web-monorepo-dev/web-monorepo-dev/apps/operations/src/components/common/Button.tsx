import { ButtonProps, Button as MuiButton } from "@mui/material";
import React from "react";

type CustomButtonProps = ButtonProps & {
  loading?: boolean;
  disabled?: boolean;
  loadingText?: string;
};

export default function Button(props: CustomButtonProps) {
  const {
    loading = false,
    disabled = false,
    loadingText = "Loading...",
    color = "primary",
    variant = "contained",
    children,
    ...rest
  } = props;

  return (
    <MuiButton
      disabled={disabled || loading}
      color={color}
      variant={variant}
      {...rest}
    >
      {loading ? loadingText : children}
    </MuiButton>
  );
}
