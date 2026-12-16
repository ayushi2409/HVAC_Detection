"use client";

import { Avatar, Button, VirtualPMIcon } from "@nclarity/ui";
import { useParams, useRouter } from "next/navigation";
import { Fragment } from "react";

export function VirtualPmEmptyState(props: {
  variant: "noBuildingSelected" | "withoutEquipment";
}) {
  const { variant } = props;
  const params = useParams();
  const buildingId = params.buildingId as string | undefined;
  const addEquipmentUrl = buildingId
    ? `/equipment/add?buildingId=${buildingId}`
    : "/equipment/add";
  const router = useRouter();

  return (
    <div className="min-h-app grid place-content-center">
      <div className="flex w-[45vw] max-w-lg flex-col items-center justify-center rounded-md bg-white p-8 shadow-md">
        <Avatar className="flex h-36 w-36 items-center justify-center bg-neutral-100">
          <VirtualPMIcon className="h-14 w-14" color="primary" />
        </Avatar>
        <div className="mt-4 text-center">
          {variant === "noBuildingSelected" ? (
            <Fragment>
              <p className="mb-4 text-gray-600">
                Select a building from the dropdown above to start your virtual
                preventive maintenance inspection.
              </p>
              <p className="text-sm text-gray-500">
                Virtual PM allows you to perform comprehensive equipment
                inspections and maintenance tasks remotely.
              </p>
            </Fragment>
          ) : null}
          {variant === "withoutEquipment" ? (
            <Fragment>
              <p className="mb-4 text-gray-600">
                There are no equipment assigned to this building.
              </p>
              <p className="text-sm text-gray-500">
                Please add equipment to this building to start your virtual
                preventive maintenance inspection.
              </p>
              <Button size="small" onClick={() => router.push(addEquipmentUrl)}>
                Add Equipment
              </Button>
            </Fragment>
          ) : null}
        </div>
      </div>
    </div>
  );
}
