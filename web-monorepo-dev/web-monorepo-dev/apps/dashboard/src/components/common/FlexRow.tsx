import Box, { BoxProps } from "@mui/material/Box";
import makeStyles from "@mui/styles/makeStyles";
import clsx from "classnames";

const useStyles = makeStyles(() => ({
  flexBox: {
    display: "flex",
    alignItems: "center",
  },
}));

type FlexRowProps = BoxProps & {
  cn?: string;
};

export default function FlexRow(props: FlexRowProps) {
  const { cn, children, ...otherProps } = props;
  const classes = useStyles();

  return (
    <Box className={clsx(classes.flexBox, cn)} {...otherProps}>
      {children}
    </Box>
  );
}
