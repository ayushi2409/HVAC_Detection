import { Theme } from "@mui/material/styles";
import createStyles from "@mui/styles/createStyles";
import makeStyles from "@mui/styles/makeStyles";

export const useCustomInsightsGroupStyles = makeStyles(
  (theme: Theme) =>
    createStyles({
      initialPhrase: {
        display: "flex",
        alignItems: "center",
        "& .MuiFormControl-root": {
          margin: theme.spacing(0, 1),
        },
      },
      field: {
        minWidth: theme.spacing(28),
        marginRight: theme.spacing(2),
        "&:last-of-type": {
          marginRight: 0,
        },
      },
    }),
  {
    classNamePrefix: "CustomInsightsGroup",
  },
);
