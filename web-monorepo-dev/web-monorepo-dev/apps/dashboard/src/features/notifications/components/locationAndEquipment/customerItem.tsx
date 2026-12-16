"use client";

import { SwitchField } from "@nclarity/ui";
import { ExpandLess, ExpandMore } from "@mui/icons-material";
import React, { useState } from "react";
import { Controller, useFormContext } from "react-hook-form";

import {
  BuildingClassified,
  UserPreferencesFormValues,
} from "../../validations/userPreferenceValidationsForm";
import { BuildingItem } from "./buildingItem";

type CustomerItemProps = {
  customerName: string;
  customerIndex: number;
  buildings: BuildingClassified[];
};

export function CustomerItem({
  customerName,
  customerIndex,
  buildings,
}: CustomerItemProps) {
  const { setValue, getValues } = useFormContext<UserPreferencesFormValues>();

  const isOpen = getValues(`selectedEquipment.${customerIndex}.enabled`);

  const [showBuildings, setShowBuildings] = useState(isOpen);

  return (
    <React.Fragment>
      <div className="flex flex-row items-center justify-between gap-2 border-0 border-b border-solid border-[#E0E0E0] py-2">
        <button
          type="button"
          className="flex flex-row gap-2 border-none bg-transparent "
          onClick={(event) => {
            event.preventDefault();
            setShowBuildings(!showBuildings);
          }}
        >
          <p className="m-0 p-0 text-base font-normal text-gray-900">
            {customerName}
          </p>
          {showBuildings ? <ExpandLess /> : <ExpandMore />}
        </button>
        <Controller
          name={`selectedEquipment.${customerIndex}.enabled`}
          render={({ field }) => {
            return (
              <SwitchField
                ref={field.ref}
                className="m-2"
                checked={field.value}
                onBlur={field.onBlur}
                onCheckedChange={(checked: boolean) => {
                  field.onChange(checked);
                  buildings.forEach((building, buildingIndex) => {
                    setValue(
                      `selectedEquipment.${customerIndex}.buildings.${buildingIndex}.enabled`,
                      checked,
                    );
                    building.equipment?.forEach((equipment, equipmentIndex) => {
                      setValue(
                        `selectedEquipment.${customerIndex}.buildings.${buildingIndex}.equipment.${equipmentIndex}.enabled`,
                        checked,
                      );
                    });
                  });
                }}
              />
            );
          }}
        />
      </div>
      <div>
        {showBuildings
          ? buildings.map((building, buildingIndex) => (
              <BuildingItem
                key={building.id}
                building={building}
                buildingIndex={buildingIndex}
                customerIndex={customerIndex}
              />
            ))
          : null}
      </div>
    </React.Fragment>
  );
}
