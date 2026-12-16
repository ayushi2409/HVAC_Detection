import { Theme } from "@mui/material";
import createStyles from "@mui/styles/createStyles";
import makeStyles from "@mui/styles/makeStyles";

export default makeStyles(
  (theme: Theme) =>
    createStyles({
      root: {
        margin: theme.spacing(2, 6),
      },
      loaderContainer: {
        display: "flex",
        justifyContent: "center",
      },
      dialogContent: {
        padding: theme.spacing(2),
        maxWidth: 540,
        overflowX: "hidden",
      },
      dialogActions: {
        margin: 0,
        padding: theme.spacing(2),
        backgroundColor: theme.palette.custom.lightGrey,
      },
    }),
  {
    classNamePrefix: "CustomDialog",
  },
);

export const useDialogTitleStyles = makeStyles(
  (theme: Theme) =>
    createStyles({
      root: {
        margin: 0,
        padding: theme.spacing(2),
        backgroundColor: theme.palette.custom.lightGrey,
      },
      closeButton: {
        position: "absolute",
        right: theme.spacing(1),
        top: theme.spacing(1),
        color: theme.palette.grey[500],
      },
    }),
  { classNamePrefix: "CustomTitle" },
);
