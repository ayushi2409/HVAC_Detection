"use client";

import React from "react";
import { useFieldArray } from "react-hook-form";

import {
  BuildingClassified,
  UserPreferencesFormValues,
} from "../../validations/userPreferenceValidationsForm";
import { CustomerItem } from "./customerItem";

export function SelectEquipment() {
  const { fields } = useFieldArray<
    UserPreferencesFormValues,
    "selectedEquipment"
  >({
    name: "selectedEquipment",
  });

  return (
    <React.Fragment>
      <div className="mt-4 flex flex-row justify-between border-0 border-b border-solid border-[#E0E0E0] px-2">
        <p className="m-0 p-0 text-base font-medium">Customers</p>
        <p className="m-0 p-0 text-base font-medium">active</p>
      </div>
      <div className="flex flex-col gap-2">
        {fields?.map((customer, customerIndex) => (
          <CustomerItem
            key={customer.id}
            customerName={customer.name}
            customerIndex={customerIndex}
            buildings={customer.buildings as BuildingClassified[]}
          />
        ))}
      </div>
    </React.Fragment>
  );
}
