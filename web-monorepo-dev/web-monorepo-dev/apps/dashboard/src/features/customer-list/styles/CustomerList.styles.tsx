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
        marginTop: "1rem", // Puedes ajustar el tamaño del margen según tus necesidades
      },
    }),
  {
    classNamePrefix: "UserList",
  },
);
