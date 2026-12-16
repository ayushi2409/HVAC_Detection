import { CircularProgress } from "@mui/material";

export default function Loader() {
  return (
    <div className="flex h-screen items-center justify-center">
      <CircularProgress
        size={48}
        sx={{
          color: "#6F359E",
        }}
      />
    </div>
  );
}
