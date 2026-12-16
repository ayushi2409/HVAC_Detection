/* eslint-disable react/jsx-sort-props */
"use client";

import { useAddBuilding } from "../hooks/useAddBuilding";
import BuildingForm from "./buildingForm";

export default function FormAddBuilding() {
  const { form, onSubmit, onFileChange, fileError, onSiteChange } =
    useAddBuilding();

  return (
    <BuildingForm
      form={form}
      onSubmit={onSubmit}
      onFileChange={onFileChange}
      fileError={fileError}
      title="Add New Building"
      submitLabel="Add Building"
      onSiteChange={onSiteChange}
    />
  );
}
