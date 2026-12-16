"use client";

import { SwitchField } from "@nclarity/ui";
import { ExpandLess, ExpandMore } from "@mui/icons-material";
import { useState } from "react";
import { Controller, useFormContext } from "react-hook-form";

import { BuildingClassified } from "../../validations/userPreferenceValidationsForm";

type BuildingItemProps = {
  building: BuildingClassified;
  customerIndex: number;
  buildingIndex: number;
};

export function BuildingItem({
  building,
  buildingIndex,
  customerIndex,
}: BuildingItemProps) {
  const { setValue } = useFormContext();

  const [isExpanded, setIsExpanded] = useState(building.enabled ?? false);

  return (
    <div className="border-0 border-b border-solid border-[#E0E0E0] bg-[#F3E5F540] ">
      <div className="-mt-2 flex flex-row items-center border-0 border-b border-solid border-[#E0E0E0] py-2 pl-8">
        <button
          type="button"
          className="flex w-full flex-row gap-2 border-none bg-transparent"
          onClick={(event) => {
            event.preventDefault();
            setIsExpanded(!isExpanded);
          }}
        >
          <p className="m-0 p-0 text-base font-normal text-gray-900">
            {building.name}
          </p>
          {isExpanded ? <ExpandLess /> : <ExpandMore />}
        </button>
        <Controller
          name={`selectedEquipment.${customerIndex}.buildings.${buildingIndex}.enabled`}
          render={({ field }) => {
            return (
              <SwitchField
                ref={field.ref}
                className="m-2"
                checked={field.value}
                onBlur={field.onBlur}
                onCheckedChange={(checked: boolean) => {
                  field.onChange(checked);

                  building.equipment?.forEach((equipment, equipmentIndex) => {
                    const equipmentField = `selectedEquipment.${customerIndex}.buildings.${buildingIndex}.equipment.${equipmentIndex}.enabled`;

                    setValue(equipmentField, checked);
                  });
                }}
              />
            );
          }}
        />
      </div>
      {isExpanded
        ? building.equipment?.map((equipment, equipmentIndex) => (
            <div
              key={equipment.id}
              className="flex flex-row items-center justify-between gap-2 bg-[#F3E5F599] py-2 pl-16 "
            >
              <div>
                <p className="m-0 p-0 text-base font-normal text-gray-900">
                  {equipment.name}
                </p>
                <p className="m-0 p-0 text-sm font-normal text-gray-900">
                  {equipment.pulseId}
                </p>
              </div>
              <Controller
                name={`selectedEquipment.${customerIndex}.buildings.${buildingIndex}.equipment.${equipmentIndex}.enabled`}
                render={({ field }) => {
                  return (
                    <SwitchField
                      ref={field.ref}
                      className="m-2"
                      checked={field.value}
                      onBlur={field.onBlur}
                      onCheckedChange={(checked: boolean) => {
                        field.onChange(checked);
                        setValue(
                          `selectedEquipment.${customerIndex}.enabled`,
                          checked,
                        );
                        setValue(
                          `selectedEquipment.${customerIndex}.buildings.${buildingIndex}.enabled`,
                          checked,
                        );
                      }}
                    />
                  );
                }}
              />
            </div>
          ))
        : null}
    </div>
  );
}
