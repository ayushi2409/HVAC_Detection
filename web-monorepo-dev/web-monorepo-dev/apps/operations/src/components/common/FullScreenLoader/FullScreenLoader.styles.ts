import { Theme } from "@mui/material/styles";
import createStyles from "@mui/styles/createStyles";
import makeStyles from "@mui/styles/makeStyles";

export default makeStyles((theme: Theme) =>
  createStyles({
    root: {
      margin: theme.spacing(2, 6),
    },
    loaderContainer: {
      display: "flex",
      justifyContent: "center",
    },
  }),
);
