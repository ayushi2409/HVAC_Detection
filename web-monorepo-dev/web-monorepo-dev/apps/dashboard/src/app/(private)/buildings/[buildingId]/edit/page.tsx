"use client";

import { useParams } from "next/navigation";
import { Fragment } from "react";

import { useGetBuildingQuery } from "@/app/(private)/buildings/[buildingId]/_core/hooks/useGetBuildingQuery";
import Loader from "@/components/loader/Loader";
import FormEditBuilding from "@/features/buildings/components/formEditBuilding";

function EditBuildingPage() {
  const { buildingId } = useParams<{ buildingId: string }>();
  const buildingQuery = useGetBuildingQuery(buildingId);

  return (
    <Fragment>
      {buildingQuery.isLoading ? <Loader /> : null}
      {buildingQuery.isSuccess ? <FormEditBuilding /> : null}
    </Fragment>
  );
}

export default EditBuildingPage;
