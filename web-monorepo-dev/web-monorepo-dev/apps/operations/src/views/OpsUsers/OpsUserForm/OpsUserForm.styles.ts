import { Theme } from "@mui/material/styles";
import createStyles from "@mui/styles/createStyles";
import makeStyles from "@mui/styles/makeStyles";

export default makeStyles(
  (theme: Theme) =>
    createStyles({
      textField: {
        paddingBottom: theme.spacing(3),
      },
      button: {
        margin: `0 ${theme.spacing(1)}`,
        minWidth: 100,
      },
      footer: {
        margin: theme.spacing(0, -3, -2, -3),
      },
    }),
  {
    classNamePrefix: "OpsUserForm",
  },
);
