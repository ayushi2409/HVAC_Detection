"use client";

import { Controller, useFormContext } from "react-hook-form";

import AddressField from "../../../components/form/AddressSelect";
import { useAddress } from "../hooks/useAddress";
import { AtlasSearchAddressResultItem } from "../services/address.service";
import { AddressByCoordinates } from "./addressByCoordinates";
import { InteractiveSearchMapView } from "./mapView";

function AddressSelect(props: {
  onChange?: (value: AtlasSearchAddressResultItem) => void;
}) {
  const { onChange } = props;
  const { formState, setValue, control } = useFormContext();

  const onAddressChange = (value: AtlasSearchAddressResultItem) => {
    setValue("city", value.address.municipality, {
      shouldDirty: true,
      shouldTouch: true,
    });
    setValue(
      "address",
      value.address.streetNumber && value.address.streetName
        ? `${value.address.streetNumber} ${value.address.streetName}`
        : value.address.freeformAddress,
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
    setValue("zipcode", value.address.postalCode, {
      shouldDirty: true,
      shouldTouch: true,
    });
    setValue("latitude", value.position.lat, {
      shouldDirty: true,
      shouldTouch: true,
    });
    setValue("longitude", value.position.lon, {
      shouldDirty: true,
      shouldTouch: true,
    });

    if (onChange) {
      onChange(value);
    }
  };

  return (
    <div className="w-full">
      <Controller
        name="address"
        control={control}
        render={({ field, fieldState }) => (
          <AddressField
            {...field}
            fullWidth
            placeholder="Write a custom address"
            margin="dense"
            size="small"
            variant="outlined"
            label="Address*"
            error={!!fieldState.error?.message}
            helperText={fieldState.error?.message}
            InputLabelProps={{
              shrink: true,
            }}
            onChange={onAddressChange}
          />
        )}
      />
      {formState.errors.zipcode ? (
        <p className="m-0 text-sm font-normal text-red-500">
          Zip code is required, please check the address
        </p>
      ) : null}
    </div>
  );
}

export function BuildingAddress() {
  const { addressSelectorChangeHandler, interactiveMapViewChangeHandler } =
    useAddress();
  const { watch } = useFormContext();
  const [latWatched, longWatched] = watch(["latitude", "longitude"]);

  return (
    <div className="mb-3">
      <div className="flex flex-col items-start ">
        <AddressSelect onChange={addressSelectorChangeHandler} />
      </div>
      <AddressByCoordinates />
      {typeof window !== "undefined" ? (
        <InteractiveSearchMapView
          position={{
            latitude: latWatched,
            longitude: longWatched,
          }}
          onChange={interactiveMapViewChangeHandler}
        />
      ) : null}
    </div>
  );
}
