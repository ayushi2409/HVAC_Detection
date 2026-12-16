import {
  Badge,
  BuildingIconFigma,
  SelectField,
  SelectItem,
} from "@nclarity/ui";

import { PelicanSite } from "../services";

type Props = {
  site: PelicanSite;
  buildings: { id: string; name: string }[];
  isLoading: boolean;
  buildingId: string;
  onBuildingChange: (buildingId: string) => void;
  existingBuildingId?: string;
};

export function SingleSiteMapping({
  site,
  buildings,
  isLoading,
  buildingId,
  onBuildingChange,
  existingBuildingId,
}: Props) {
  const isAlreadyLinked = !!existingBuildingId;
  const currentBuildingId = isAlreadyLinked ? existingBuildingId : buildingId;

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded border border-solid border-gray-200 p-3">
        <div className="mb-3 flex items-start justify-between">
          <div className="flex gap-4">
            <div className="bg-brand-50/15 flex h-12 w-12 items-center justify-center rounded-full">
              <BuildingIconFigma className="text-brand-500 h-8 w-8" />
            </div>
            <div>
              <p className="m-0 font-medium">{site.name}</p>
              <p className="m-0 text-xs text-gray-500">{site.domain}</p>
            </div>
          </div>
          {isAlreadyLinked ? (
            <Badge color="green" size="md">
              Connected
            </Badge>
          ) : null}
        </div>

        <SelectField
          placeholder="Select Building"
          value={currentBuildingId || ""}
          disabled={isLoading || isAlreadyLinked}
          onValueChange={onBuildingChange}
        >
          {buildings.map((b) => (
            <SelectItem key={b.id} value={b.id}>
              {b.name}
            </SelectItem>
          ))}
        </SelectField>
      </div>
    </div>
  );
}
