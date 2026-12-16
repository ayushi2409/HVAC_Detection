import createStyles from "@mui/styles/createStyles";
import makeStyles from "@mui/styles/makeStyles";

export const useGroupStyles = makeStyles(
  () =>
    createStyles({
      field: {
        minWidth: 228,
        marginRight: 16,
        "&:last-of-type": {
          marginRight: 0,
        },
      },
      item: {
        borderBottom: `1px solid #e0e0e0`,
        marginBottom: 24,
      },
      header: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        "& .MuiFormControl-root": {
          minWidth: 120,
        },
        marginBottom: 32,
      },
      groupActions: {
        display: "flex",
        justifyContent: "flex-end",
      },
      condition: {
        minWidth: 128,
      },
      hr: {
        border: "none",
        borderBottom: `1px solid #e0e0e0`,
        margin: "16px 0 16px 0",
      },
      groupHr: {
        border: "none",
        marginBottom: 32,
        "&:last-of-type": {
          marginBottom: 0,
        },
      },
    }),
  {
    classNamePrefix: "CustomInsightsGroup",
  },
);
