/* eslint-disable react/jsx-sort-props */
"use client";

import Loader from "../../../components/loader/Loader";
import { useEditBuilding } from "../hooks/useEditBuilding";
import BuildingForm from "./buildingForm";

export default function FormEditBuilding() {
  const {
    form,
    onSubmit,
    buildingQuery,
    onFileChange,
    fileError,
    onRemovePicture,
    onSiteChange,
  } = useEditBuilding();

  if (buildingQuery.isLoading) return <Loader />;
  if (buildingQuery.isError) return <div>error trying to load building</div>;
  if (!buildingQuery.data) return null;

  return (
    <BuildingForm
      form={form}
      onSubmit={onSubmit}
      onFileChange={onFileChange}
      fileError={fileError}
      title="Edit Building Details"
      submitLabel="Save Changes"
      onRemovePicture={onRemovePicture}
      building={buildingQuery.data}
      onSiteChange={onSiteChange}
    />
  );
}
