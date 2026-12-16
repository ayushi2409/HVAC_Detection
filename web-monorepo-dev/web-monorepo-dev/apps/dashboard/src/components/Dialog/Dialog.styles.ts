import createStyles from "@mui/styles/createStyles";
import makeStyles from "@mui/styles/makeStyles";

import Theme from "../../config/theme";

const theme = Theme;

export default makeStyles(
  () =>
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
        backgroundColor: theme.palette.grey[200],
      },
    }),
  {
    classNamePrefix: "CustomDialog",
  },
);

export const useDialogTitleStyles = makeStyles(
  () =>
    createStyles({
      root: {
        margin: 0,
        padding: theme.spacing(2),
        backgroundColor: theme.palette.grey[200],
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
