import Paper from "@mui/material/Paper";
import makeStyles from "@mui/styles/makeStyles";
import React from "react";

const useStyles = makeStyles((theme) => ({
  root: {
    display: "flex",
    justifyContent: "center",
    padding: theme.spacing(2),
    backgroundColor: theme.palette.custom.lightGrey,
  },
}));

function FormFooterWrapper({ cn = "", children }) {
  const classes = useStyles();

  return <Paper className={`${classes.root} ${cn}`}>{children}</Paper>;
}

export default FormFooterWrapper;
