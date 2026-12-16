import { Theme } from "@mui/material/styles";
import createStyles from "@mui/styles/createStyles";
import makeStyles from "@mui/styles/makeStyles";

export default makeStyles((theme: Theme) =>
  createStyles({
    root: {
      width: "100%",
      marginTop: theme.spacing(2),
    },
    header: {
      marginTop: theme.spacing(3),
      justifyContent: "space-between",
      display: "flex",
    },
    addButton: {
      minWidth: "200px",
    },
    menuIcon: {
      float: "left",
    },
    table: {
      minWidth: 650,
      border: `2px solid ${theme.palette.grey[50]}`,
      borderRadius: "5px",
    },
    tableHeader: {
      backgroundColor: theme.palette.grey[50],
      "& th": {
        padding: 8,
        paddingLeft: 32,
        textAlign: "left",
      },
      "& .menuHeader": {
        paddingLeft: "0rem",
      },
    },
    tableBody: {
      "& td": {
        padding: 8,
        paddingLeft: 32,
        textAlign: "left",
      },
    },
    menuHeader: {
      paddingLeft: "1rem !important",
      textAlign: "center",
      maxWidth: "1rem",
    },
    firstColumn: {
      color: theme.palette.primary.main,
      borderRight: `2px solid ${theme.palette.grey[50]}`,
    },
    settingColumn: {
      textAlign: "center",
    },
    textField: {
      maxWidth: "200px",
      backgroundColor: theme.palette.grey[100],
      outline: "none",
      borderColor: theme.palette.grey[100],
      "&:hover": {
        borderColor: theme.palette.grey[100],
        outlineColor: theme.palette.grey[100],
      },
      "&>div": {
        color: "white",
        border: "none",
      },
    },
  }),
);
