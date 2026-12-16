import { createStyles, makeStyles } from "@mui/styles";

export const useCustomersListStyles = makeStyles(
  () =>
    createStyles({
      header: {
        display: "flex",
        flexDirection: "row",
        justifyContent: "space-between",
      },
      space: {
        marginTop: "1rem",
      },
    }),
  {
    classNamePrefix: "UserList",
  },
);
