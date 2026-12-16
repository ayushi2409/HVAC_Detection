import { Box, BoxProps } from "@mui/material";

import MainLogoImage from "../../assets/LogoMain.svg";

export default function Logo(
  props: BoxProps & { src?: string; width?: number },
) {
  const { src = MainLogoImage, width, ...rest } = props;

  return (
    <Box {...rest}>
      <img src={src} alt="nClarity" />
    </Box>
  );
}
