"use client";

import { TextField } from "@nclarity/ui";
import { Controller, useFormContext } from "react-hook-form";

import { useAddress } from "../hooks/useAddress";
import { BuildingFormSchema } from "../validations/buildingFormSchema";

export function AddressByCoordinates() {
  const { control, watch } = useFormContext<BuildingFormSchema>();
  const { interactiveMapViewChangeHandler } = useAddress();

  return (
    <div className="mt-4 flex flex gap-2">
      <Controller
        name="latitude"
        control={control}
        render={({ field, fieldState }) => (
          <TextField
            {...field}
            isFullWidth
            required
            type="number"
            value={field.value}
            label="Latitude"
            placeholder="Latitude"
            LabelProps={{ className: "text-sm" }}
            margin="dense"
            fieldSize="small"
            invalid={!!fieldState.error?.message}
            helperText={fieldState.error?.message}
            onBlur={field.onBlur}
            onChange={(e) => {
              field.onChange(e);
              interactiveMapViewChangeHandler(
                Number(watch("longitude")),
                Number(e.target.value),
              );
            }}
          />
        )}
      />
      <Controller
        name="longitude"
        control={control}
        render={({ field, fieldState }) => (
          <TextField
            {...field}
            isFullWidth
            required
            type="number"
            value={field.value}
            label="Longitude"
            placeholder="Longitude"
            LabelProps={{ className: "text-sm" }}
            margin="dense"
            fieldSize="small"
            invalid={!!fieldState.error?.message}
            helperText={fieldState.error?.message}
            onBlur={field.onBlur}
            onChange={(e) => {
              field.onChange(e);
              interactiveMapViewChangeHandler(
                Number(e.target.value),
                Number(watch("latitude")),
              );
            }}
          />
        )}
      />
    </div>
  );
}
