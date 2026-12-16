import createStyles from "@mui/styles/createStyles";
import makeStyles from "@mui/styles/makeStyles";

export default makeStyles(() =>
  createStyles({
    root: {
      display: "flex",
      alignItems: "center",
    },
    dialog: {
      maxWidth: 500,
    },
    button: {
      minWidth: 250,
    },
  }),
);
