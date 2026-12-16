import { Typography } from "@mui/material";

type RenderTableRowProps = {
  label: string;
  value?: React.ReactNode;
};

export function KeyValueRow({ label, value }: RenderTableRowProps) {
  return (
    <dl className="my-1 flex w-full flex-row items-center justify-center">
      <dt className="w-full pl-6 text-sm">{label}</dt>
      <dd className="-m-5 flex w-3/12 md:w-full">
        {typeof value === "string" || typeof value === "number" ? (
          <Typography className="text-brand pl-4 text-sm font-semibold">
            {value ? value : " "}
          </Typography>
        ) : (
          value
        )}
      </dd>
    </dl>
  );
}
