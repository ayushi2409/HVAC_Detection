import { Button } from "@nclarity/ui";
import { Hydrate, dehydrate } from "@tanstack/react-query";
import Link from "next/link";

import Building from "@/app/(private)/buildings/[buildingId]/_core/components/building";
import SsrBuildingsService from "@/app/(private)/buildings/_core/service.ssr";
import getQueryClient from "@/app/getQueryClient";
import { buildingsKeys } from "@/core/factories/queryKeys.factory";
import { BuildingWithCustomerAndContact } from "../_core/client";

export default async function BuildingPage(props: {
  params: {
    buildingId: string;
  };
}) {
  const { params } = props;
  const { buildingId } = params;
  const queryClient = getQueryClient();

  await queryClient.prefetchQuery({
    queryKey: buildingsKeys.detail(buildingId),
    queryFn: () => SsrBuildingsService.getBuilding(buildingId),
  });

  await queryClient.prefetchQuery({
    queryKey: buildingsKeys.equipment(buildingId),
    queryFn: () => SsrBuildingsService.getEquipmentForBuilding(buildingId),
  });

  const dehydratedState = dehydrate(queryClient);

  const building =
    await queryClient.getQueryData<BuildingWithCustomerAndContact>(
      buildingsKeys.detail(buildingId),
    );

  return (
    <Hydrate state={dehydratedState}>
      <div className="flex items-center justify-between">
        <h1 data-testid="building-name" className="m-0 text-5xl font-bold">
          Buildings / {building?.name || ""}
        </h1>
        <Button
          data-testid="edit-building-button"
          className="max-h-11 min-w-[250px] no-underline"
          // @ts-expect-error - fix types for button
          as={Link}
          href={`/buildings/${buildingId}/edit`}
        >
          Edit Building
        </Button>
      </div>
      <Building />
    </Hydrate>
  );
}
