"use client";

import { ToggleGroup, ToggleGroupItem } from "@nclarity/ui";
import { useState } from "react";
import { useFieldArray, useFormContext } from "react-hook-form";

import useAuthenticationContext from "../../../../core/contexts/Authentication/useAuthenticationContext";
import { useGetAllEquipmentQuery } from "../../../../core/queries/equipment.queries";
import { useGetUserPreferencesQuery } from "../../../../core/queries/preferences.queries";
import { UserPreferencesFormValues } from "../../validations/userPreferenceValidationsForm";
import { SelectEquipment } from "./selectEquipment";

export function LocationAndEquipment() {
  const user = useAuthenticationContext();
  const userId = user.user.data?.id as number;
  const preferencesQuery = useGetUserPreferencesQuery(userId);
  const getAllEquipmentQuery = useGetAllEquipmentQuery();

  const isEverythingSelected =
    preferencesQuery.data?.data?.selectedEquipment?.length ===
    getAllEquipmentQuery.data?.data.length;

  const { setValue } = useFormContext<UserPreferencesFormValues>();

  const [showCustomers, setShowCustomers] = useState(isEverythingSelected);

  const { fields } = useFieldArray<
    UserPreferencesFormValues,
    "selectedEquipment"
  >({
    name: "selectedEquipment",
  });

  const handleChange = (value: string) => {
    setShowCustomers(!showCustomers);

    if (value === "everything") {
      fields.forEach((customer, customerIndex) => {
        setValue(`selectedEquipment.${customerIndex}.enabled`, true, {
          shouldDirty: true,
        });

        customer.buildings?.forEach((building, buildingIndex) => {
          setValue(
            `selectedEquipment.${customerIndex}.buildings.${buildingIndex}.enabled`,
            true,
            { shouldDirty: true },
          );

          building.equipment?.forEach((equipment, equipmentIndex) => {
            setValue(
              `selectedEquipment.${customerIndex}.buildings.${buildingIndex}.equipment.${equipmentIndex}.enabled`,
              true,
              { shouldDirty: true },
            );
          });
        });
      });
    }
  };

  return (
    <div className="col-span-4 rounded-lg bg-white p-4 shadow sm:col-span-6 md:col-span-4">
      <h2 className="text-brand m-0 p-0 text-2xl font-normal">
        Location & Equipment Specific
      </h2>
      <p className="m-0 mb-4 p-0 text-sm font-medium">
        What would you like to be notified about?
      </p>
      <ToggleGroup
        appearance="segmented"
        value={showCustomers ? "everything" : "narrow list"}
        aria-label="Availability"
        type="single"
        className="flex w-full flex-row items-center font-semibold"
        onValueChange={(value) => handleChange(value)}
      >
        <ToggleGroupItem value="everything">Everything</ToggleGroupItem>
        <ToggleGroupItem value="narrow list">Narrow List</ToggleGroupItem>
      </ToggleGroup>
      {showCustomers ? null : <SelectEquipment />}
    </div>
  );
}
