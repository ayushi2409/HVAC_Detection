import {
  Badge,
  BuildingIconFigma,
  SelectField,
  SelectItem,
} from "@nclarity/ui";

import { PelicanSite } from "@/app/(private)/account/_core/services";

type Props = {
  sites: PelicanSite[];
  buildings: { id: string; name: string }[];
  isLoading: boolean;
  selectedBuildings: Record<string, string>;
  onBuildingChange: (siteIdKey: string, buildingId: string) => void;
  existingSitesMap: Record<string, string>; // Maps site Name -> Building ID
};

export function MultiSiteMapping({
  sites,
  buildings,
  isLoading,
  selectedBuildings,
  onBuildingChange,
  existingSitesMap,
}: Props) {
  const getSiteKey = (site: PelicanSite) => site.id || site.name;

  return (
    <div className="flex flex-col gap-4">
      {sites.map((site) => {
        const uniqueKey = getSiteKey(site);

        // Check if site is already linked
        const existingBuildingId = existingSitesMap[site.name];
        const isAlreadyLinked = !!existingBuildingId;

        const buildingId = isAlreadyLinked
          ? existingBuildingId
          : selectedBuildings[uniqueKey];

        const otherSelectedBuildingIds = Object.entries(selectedBuildings)
          .filter(([key]) => key !== uniqueKey)
          .map(([_, val]) => val);

        return (
          <div
            key={uniqueKey}
            className="rounded-xl border border-solid border-gray-200 p-3"
          >
            <div className="mb-3 flex items-start justify-between gap-4">
              <div className="flex gap-4">
                <div className="bg-brand-50/15 flex h-12 w-12 items-center justify-center rounded-full">
                  <BuildingIconFigma className="text-brand-500 h-8 w-8" />
                </div>
                <div>
                  <p className="font-medium">{site.name}</p>
                  <p className="text-xs text-gray-500">{site.domain}</p>
                </div>
              </div>
              {isAlreadyLinked ? (
                <Badge color="green" size="md">
                  Connected
                </Badge>
              ) : null}
            </div>

            <div className="flex flex-col items-end justify-end">
              <SelectField
                placeholder="Select Building"
                value={buildingId || ""}
                disabled={isLoading || isAlreadyLinked}
                className="w-full"
                onValueChange={(val) => onBuildingChange(uniqueKey, val)}
              >
                {buildings.map((b) => (
                  <SelectItem
                    key={b.id}
                    value={b.id}
                    disabled={otherSelectedBuildingIds.includes(b.id)}
                  >
                    {b.name}
                  </SelectItem>
                ))}
              </SelectField>
            </div>
          </div>
        );
      })}
    </div>
  );
}
