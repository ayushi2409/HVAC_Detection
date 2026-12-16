import { Button, Typography } from "@mui/material";
import { Fragment } from "react";

import CustomDialog from "@/components/Dialog/Dialog.component";

// import { useNavigationAway } from "../hooks/useNavigationAway";

type AwayNavigationPromptProps = {
  shouldShowNavigationPrompt: boolean;
  onConfirmNavigationAway: () => void;
  onCancelNavigationAway: () => void;
  children: React.ReactNode;
};

export function AwayNavigationPrompt({
  shouldShowNavigationPrompt,
  onCancelNavigationAway,
  onConfirmNavigationAway,
  children,
}: AwayNavigationPromptProps) {
  return (
    <Fragment>
      {children}
      <CustomDialog
        open={shouldShowNavigationPrompt}
        title="Are you sure you want to leave?"
        FooterProps={{
          classes: {
            root: "m-0",
          },
        }}
        footer={
          <Fragment>
            <Button
              variant="text"
              color="error"
              onClick={onConfirmNavigationAway}
            >
              Continue without saving
            </Button>
            <Button variant="text" onClick={onCancelNavigationAway}>
              Save and continue
            </Button>
          </Fragment>
        }
      >
        <Typography variant="body1">
          You&apos;re about to leave the page. Any unsaved changes will be lost.
        </Typography>
      </CustomDialog>
    </Fragment>
  );
}
