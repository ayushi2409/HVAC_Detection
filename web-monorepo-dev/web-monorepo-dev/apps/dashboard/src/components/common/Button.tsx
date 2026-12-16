import { ButtonProps, Button as MuiButton } from "@mui/material";
import React from "react";

type CustomButtonProps = ButtonProps & {
  disabled?: boolean;
  loading?: boolean;
  loadingText?: string;
};

const Button: React.FC<CustomButtonProps> = React.forwardRef(function ButtonLow(
  props: CustomButtonProps,
  ref: React.ForwardedRef<HTMLButtonElement>,
) {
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
      ref={ref}
      disabled={disabled || loading}
      color={color}
      variant={variant}
      {...rest}
    >
      {loading ? loadingText : children}
    </MuiButton>
  );
});

export default Button;
