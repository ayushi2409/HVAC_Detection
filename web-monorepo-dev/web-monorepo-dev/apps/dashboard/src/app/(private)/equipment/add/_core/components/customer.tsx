"use client";

import { SelectField, SelectItem, UiLink } from "@nclarity/ui";
import { Fragment } from "react";
import { Controller, useFormContext } from "react-hook-form";

import type { GetAllCustomersResponseData } from "@/core/services/customers.service";
import { EquipmentAddFormPrerequisites } from "../types";

export function CustomerSection(props: {
  customers: GetAllCustomersResponseData;
}) {
  const { customers } = props;
  const { watch } = useFormContext<EquipmentAddFormPrerequisites>();

  const customerIdWatcher = watch("customerId");

  return (
    <Fragment>
      <Controller
        name="customerId"
        render={({ field, fieldState, formState }) => (
          <SelectField
            ref={field.ref}
            isFullWidth
            required
            label="Customer"
            fieldSize="small"
            margin="dense"
            invalid={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
            defaultValue={formState.defaultValues?.customerId}
            disabled={formState.isSubmitting}
            name={field.name}
            value={field.value}
            className="mb-6 text-left"
            data-testid="equipment-add-customer-select"
            onValueChange={field.onChange}
            onBlur={field.onBlur}
          >
            {customers.map((customer) => (
              <SelectItem key={customer.id} value={customer.id}>
                {customer.name}
              </SelectItem>
            ))}
          </SelectField>
        )}
      />
      {!customerIdWatcher ? (
        <div className="my-4 text-sm">
          <p className="mb-0">
            Don&apos;t see the customer you&apos;re looking for?
          </p>
          <p className="mt-0">
            Click &quot;Add new customer&quot; to create one.
          </p>
          <UiLink className="my-4 text-base" href="/customers/add">
            Add New Customer
          </UiLink>
        </div>
      ) : null}
    </Fragment>
  );
}
