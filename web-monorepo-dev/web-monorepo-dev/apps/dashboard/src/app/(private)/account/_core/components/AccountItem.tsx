import { Badge } from "@nclarity/ui";
import { CheckIcon } from "@heroicons/react/24/solid";

interface AccountItemProps {
  name: string;
  sitesCount: number;
  linkedSitesCount: number;
  children?: React.ReactNode;
}

export function AccountItem({
  name,
  sitesCount,
  linkedSitesCount,
  children,
}: AccountItemProps) {
  return (
    <div className="flex flex-col gap-4 rounded-lg border border-solid border-gray-200 bg-white p-4">
      <div className="flex items-center justify-between">
        <div>
          <h6 className="m-0 text-base font-semibold text-gray-900">{name}</h6>
        </div>
        <Badge className="rounded-xl bg-lime-500 px-2 text-white" color="green">
          <CheckIcon className="h-4 w-4" /> Active
        </Badge>
      </div>

      <div className="flex gap-4 text-sm">
        <p className="m-0 text-gray-500">
          Sites: <strong className="text-black">{sitesCount}</strong>
        </p>
        <p className="m-0 text-gray-500">
          Linked: <strong className="text-black">{linkedSitesCount}</strong>
        </p>
      </div>

      <div className="flex flex-col gap-3">{children}</div>
    </div>
  );
}
