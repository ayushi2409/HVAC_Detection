"use client";

import { SelectField, SelectItem, UiLink } from "@nclarity/ui";
import { Collapse } from "@mui/material";
import { Building } from "@nclarityai/contracts";
import { Fragment, useEffect, useState } from "react";
import { Controller, useFormContext } from "react-hook-form";

import { useGetAllCustomersQuery } from "@/core/queries/customers.queries";
import { EquipmentAddFormPrerequisites } from "../types";

export function BuildingSection() {
  const { watch } = useFormContext();
  const customersQuery = useGetAllCustomersQuery();
  const [buildingsForCustomer, setBuildingsForCustomer] = useState<Building[]>(
    [],
  );

  const buildingWatcher = watch("buildingId");
  const customerWatcher = watch("customerId");

  useEffect(() => {
    if (customerWatcher) {
      if (customersQuery.data) {
        const customer = customersQuery.data?.data?.find(
          (customer) => customer.id === customerWatcher,
        );

        if (customer) {
          setBuildingsForCustomer(customer.customerBuildings);
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customerWatcher]);

  return (
    <Collapse in={!!customerWatcher}>
      {!!buildingsForCustomer.length ? (
        <Fragment>
          <Controller<EquipmentAddFormPrerequisites>
            name="buildingId"
            render={({ field, fieldState, formState }) => (
              <SelectField
                ref={field.ref}
                isFullWidth
                required
                label="Building"
                fieldSize="small"
                margin="dense"
                invalid={Boolean(fieldState.error)}
                helperText={fieldState.error?.message}
                defaultValue={formState.defaultValues?.buildingId}
                name={field.name}
                value={field.value}
                className="mb-6 text-left"
                placeholder={
                  !!buildingsForCustomer.length ? "" : "No buildings"
                }
                disabled={
                  !buildingsForCustomer.length || formState.isSubmitting
                }
                onValueChange={field.onChange}
                onBlur={field.onBlur}
              >
                {buildingsForCustomer.map((building) => (
                  <SelectItem key={building.id} value={building.id}>
                    {building.name}
                  </SelectItem>
                ))}
              </SelectField>
            )}
          />
          <Collapse in={!buildingWatcher}>
            <div className="my-4">
              <p className="mb-0">
                Don&apos;t see the building you&apos;re looking for?
              </p>
              <p className="mt-0">
                Click &quot;Add new building&quot; to create one under the
                selected customer.
              </p>
              <UiLink
                className="my-4"
                href={`/buildings/add?customerId=${customerWatcher}`}
              >
                Add New Building
              </UiLink>
            </div>
          </Collapse>
        </Fragment>
      ) : (
        <div className="my-4 text-sm">
          <p className="mb-0">
            This customer doesn&apos;t have any buildings yet.
          </p>
          <p className="mt-0">
            Click &quot;Add new building&quot; to create one under the selected
            customer.
          </p>
          <UiLink
            className="my-4 text-base"
            href={`/buildings/add?customerId=${customerWatcher}`}
          >
            Add New Building
          </UiLink>
        </div>
      )}
    </Collapse>
  );
}
