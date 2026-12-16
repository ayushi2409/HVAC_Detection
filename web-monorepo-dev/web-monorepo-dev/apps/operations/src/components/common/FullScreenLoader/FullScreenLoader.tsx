import { CircularProgress, Typography } from "@mui/material";

type FullScreenLoaderProps = {
  title?: string;
};

export default function FullScreenLoader(props: FullScreenLoaderProps) {
  const { title } = props;

  return (
    <div className="flex h-full w-full items-center justify-center">
      {title ? <Typography variant="h2"> {title} </Typography> : null}
      <div className="flex h-full w-full items-center justify-center">
        <CircularProgress size={48} />
      </div>
    </div>
  );
}
