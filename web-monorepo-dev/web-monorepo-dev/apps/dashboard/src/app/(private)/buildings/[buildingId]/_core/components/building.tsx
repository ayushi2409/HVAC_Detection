"use client";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  BuildingIcon,
  Button,
} from "@nclarity/ui";
import { useQuery } from "@tanstack/react-query";
import { compact } from "lodash";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Fragment } from "react";

import { AssignedEquipmentTable } from "@/app/(private)/buildings/[buildingId]/_core/components/table";
import { formatPhone } from "@/app/(private)/buildings/[buildingId]/_core/hooks/formatPhone";
import { useGetBuildingQuery } from "@/app/(private)/buildings/[buildingId]/_core/hooks/useGetBuildingQuery";
import BuildingsService from "@/app/(private)/buildings/_core/client";
import { buildingsKeys } from "@/core/factories/queryKeys.factory";

export default function Building() {
  const router = useRouter();
  const { buildingId } = useParams<{ buildingId: string }>();
  const buildingQuery = useGetBuildingQuery(buildingId);
  const equipmentPerBuildingQuery = useQuery({
    queryKey: buildingsKeys.equipment(buildingId),
    queryFn: () => BuildingsService.getEquipmentForBuilding(buildingId),
  });

  return (
    <div className="mt-4 grid grid-cols-7 gap-4">
      <div className="col-span-2 grid gap-4">
        <section
          data-testid="building-information"
          className="rounded-lg bg-white p-4 shadow-md"
        >
          <h2 className="text-brand mb-4 text-2xl">Building information</h2>
          <h4 className="text-brand m-0 text-base font-medium">Name</h4>
          <p className="mt-0">{buildingQuery.data?.name}</p>
          <h4 className="text-brand m-0 text-base font-medium">Address</h4>
          <p className="my-0">{buildingQuery.data?.address}</p>
          <p className="mt-0">
            {compact([
              buildingQuery.data?.city,
              buildingQuery.data?.state,
              buildingQuery.data?.zipcode,
            ]).join(", ")}
          </p>
          {buildingQuery.data?.yearBuilt ? (
            <Fragment>
              <h4 className="text-brand m-0 text-base font-medium">
                Year Built
              </h4>
              <p className="mt-0">{buildingQuery.data?.yearBuilt}</p>
            </Fragment>
          ) : null}
          {buildingQuery.data?.grossArea ? (
            <Fragment>
              <h4 className="text-brand m-0 text-base font-medium">
                Gross area
              </h4>
              <p className="mt-0">{buildingQuery.data?.grossArea}</p>
            </Fragment>
          ) : null}
          <h4 className="text-brand m-0 text-base font-medium">Region</h4>
          {buildingQuery.data?.regionId ? (
            <p className="mt-0">{buildingQuery.data?.region.name}</p>
          ) : (
            <p className="my-2">
              <Link
                className="text-brand hover:text-brand/75 no-underline transition-colors hover:underline"
                href={`/buildings/${buildingQuery.data?.id}/edit`}
              >
                Assign to a Region
              </Link>
            </p>
          )}

          <h4 className="text-brand m-0 mb-4 text-base font-medium">Photo</h4>
          <Avatar className="h-36 w-36 rounded-none bg-zinc-300">
            <AvatarFallback delayMs={600}>
              <BuildingIcon className="h-28 w-28 fill-white" />
            </AvatarFallback>
            <AvatarImage
              src={buildingQuery.data?.image}
              alt={buildingQuery.data?.name}
            />
          </Avatar>
        </section>
        <section
          data-testid="site-contact"
          className="rounded-lg bg-white p-4 shadow-md"
        >
          <h2 className="text-brand mb-4 text-2xl">Site contact</h2>
          <h4 className="text-brand m-0 text-base font-medium">Name</h4>
          <p className="mt-0">{buildingQuery.data?.contactInfo?.name}</p>
          <h4 className="text-brand m-0 text-base font-medium">Phone</h4>
          <p className="mt-0">
            {formatPhone(buildingQuery.data?.contactInfo?.phone as string)}
          </p>
          <h4 className="text-brand m-0 text-base font-medium">Email</h4>
          <p className="mt-0">{buildingQuery.data?.contactInfo?.email}</p>
        </section>
      </div>
      <section className="col-span-5 w-full rounded-lg bg-white p-4 shadow-md">
        {equipmentPerBuildingQuery.data?.length === 0 ? (
          <div data-testid="no-assigned-equipment-message">
            <p>There is no assigned equipment.</p>
            <Button
              onClick={() =>
                router.push(`/equipment/add?buildingId=${buildingId as string}`)
              }
            >
              Add equipment
            </Button>
          </div>
        ) : null}
        {equipmentPerBuildingQuery.data?.length != 0 ? (
          <div data-testid="assigned-equipment" className="overflow-x">
            <AssignedEquipmentTable />
            <Button
              className="mt-4"
              onClick={() =>
                router.push(`/equipment/add?buildingId=${buildingId as string}`)
              }
            >
              Add new equipment
            </Button>
          </div>
        ) : null}
      </section>
    </div>
  );
}
