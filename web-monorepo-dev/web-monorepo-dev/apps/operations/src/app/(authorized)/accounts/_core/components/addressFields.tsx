"use client";

import { TextButton } from "@nclarity/ui";
import { compact } from "lodash";
import { Fragment, useState } from "react";
import { Controller, useFormContext } from "react-hook-form";

import { AccountFormAttributes } from "@/app/(authorized)/accounts/_core/validations/accountSchema";
import AddressField from "@/components/addressField/addresses";
import { AtlasSearchAddressResultItem } from "@/core/services/addresses.service";

function AddressSelect() {
  const { setValue } = useFormContext();

  const onAddressChange = (value: AtlasSearchAddressResultItem) => {
    setValue("city", value.address.municipality, {
      shouldDirty: true,
      shouldTouch: true,
    });
    setValue(
      "address1",
      `${value.address.streetNumber} ${value.address.streetName}`,
      {
        shouldDirty: true,
        shouldTouch: true,
      },
    );
    setValue("street", value.address.streetNumber, {
      shouldDirty: true,
      shouldTouch: true,
    });
    setValue("country", value.address.country, {
      shouldDirty: true,
      shouldTouch: true,
    });
    setValue("state", value.address.countrySubdivision, {
      shouldDirty: true,
      shouldTouch: true,
    });
    setValue("zip", value.address.postalCode, {
      shouldDirty: true,
      shouldTouch: true,
    });
  };

  return (
    <Controller<AccountFormAttributes>
      name="address1"
      render={({ field, fieldState }) => (
        <AddressField
          {...field}
          fullWidth
          error={Boolean(fieldState.error)}
          value={field.value?.toString() ?? ""}
          helperText={fieldState.error?.message}
          name="address1"
          margin="normal"
          size="small"
          variant="outlined"
          label="Address *"
          InputLabelProps={{
            shrink: true,
          }}
          classes={{
            root: "w-full",
          }}
          onChange={onAddressChange}
        />
      )}
    />
  );
}

function SelectedAddress() {
  const { getValues } = useFormContext<AccountFormAttributes>();

  return (
    <Fragment>
      <p className="mb-0">{getValues("address1")}</p>
      <p className="mt-0">
        {compact([
          getValues("city"),
          getValues("state"),
          getValues("zip"),
        ]).join(", ")}
      </p>
    </Fragment>
  );
}

export function AccountAddress() {
  const { getValues, watch } = useFormContext<AccountFormAttributes>();
  const [isSearching, setIsSearching] = useState(!getValues("city"));
  const hasAddress = Boolean(watch("address1"));

  if (isSearching) {
    return (
      <Fragment>
        <AddressSelect />
        {hasAddress ? (
          <Fragment>
            <h4 className="text-brand mb-1 mt-4 text-sm font-medium">
              Selected address
            </h4>
            <SelectedAddress />
          </Fragment>
        ) : null}
      </Fragment>
    );
  }

  return (
    <Fragment>
      <div className="flex items-center justify-between">
        <h4 className="text-brand m-0 text-base font-medium">Address</h4>
        <TextButton type="button" onClick={() => setIsSearching(true)}>
          Edit
        </TextButton>
      </div>
      <SelectedAddress />
    </Fragment>
  );
}
