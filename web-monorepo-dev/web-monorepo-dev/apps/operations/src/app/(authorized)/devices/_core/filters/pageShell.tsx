import { ReactNode } from "react";

export function FiltersPageShell(props: {
  title: string;
  description: string;
  filters: ReactNode;
  summary?: ReactNode;
  children: ReactNode;
}) {
  const { title, description, filters, summary, children } = props;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="shrink-0 bg-gray-50 pb-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="m-0 text-5xl font-bold text-black/80">{title}</h1>
            <p>{description}</p>
          </div>
          {summary}
        </div>
        {filters}
      </div>
      <div className="min-h-0 flex-1 [&_.table-container]:my-0 [&_.table-container]:h-full">
        {children}
      </div>
    </div>
  );
}
