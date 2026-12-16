/* eslint-disable react/jsx-max-depth */
/* eslint-disable react/jsx-sort-props */
/* eslint-disable padding-line-between-statements */
"use client";

import { SelectField, SelectItem, TextField } from "@nclarity/ui";
import { Region } from "@nclarityai/contracts";
import React from "react";
import { Controller } from "react-hook-form";

import { CustomerWithBuildings } from "@/core/services/customers.service";
import { BuildingPictureField } from "./buildingPictureField";

export type BuildingProfileFieldsProps = {
  customers: CustomerWithBuildings[];
  regions: Region[];
  onFileChange: (file: File) => void;
  fileError: string | null;
  onRemovePicture?: () => void;
  building?: {
    name: string;
    image?: string | null;
  };
};

export function BuildingProfileFields({
  customers,
  regions,
  onFileChange,
  fileError,
  onRemovePicture,
  building,
}: BuildingProfileFieldsProps) {
  return (
    <React.Fragment>
      <p className="mb-3 text-xs text-gray-500">Building Profile</p>

      <Controller
        name="name"
        render={({ field, fieldState, formState }) => (
          <div className="mb-4">
            <TextField
              ref={field.ref}
              required
              isFullWidth
              fieldSize="small"
              margin="dense"
              LabelProps={{ className: "text-sm" }}
              label="Building Name"
              placeholder="Stark Tower"
              invalid={Boolean(fieldState.error)}
              helperText={fieldState.error?.message}
              disabled={formState.isSubmitting}
              value={(field.value as string) ?? ""}
              onChange={field.onChange}
              onBlur={field.onBlur}
            />
          </div>
        )}
      />

      <Controller
        name="customerId"
        render={({ field, fieldState, formState }) => (
          <div className="mb-4">
            <SelectField
              ref={field.ref}
              required
              fieldSize="small"
              margin="dense"
              label="Customer"
              LabelProps={{ className: "text-sm" }}
              placeholder="Select Customer"
              invalid={!!fieldState.error}
              helperText={fieldState.error?.message}
              disabled={formState.isSubmitting}
              value={field.value}
              name={field.name}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
            >
              {customers.map((customer) => (
                <SelectItem key={customer.id} value={customer.id}>
                  {customer.name}
                </SelectItem>
              ))}
            </SelectField>
          </div>
        )}
      />

      <Controller
        name="regionId"
        render={({ field, fieldState }) => (
          <div className="mb-6">
            <SelectField
              ref={field.ref}
              required
              label="Region"
              LabelProps={{ className: "text-sm" }}
              fieldSize="small"
              margin="dense"
              placeholder="Select Region"
              value={field.value ?? ""}
              name={field.name}
              invalid={!!fieldState.error}
              helperText={fieldState.error?.message}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
            >
              {regions.map((region) => (
                <SelectItem key={region.id} value={region.id}>
                  {region.name}
                </SelectItem>
              ))}
            </SelectField>
          </div>
        )}
      />

      <BuildingPictureField
        onFileChange={onFileChange}
        fileError={fileError}
        onRemovePicture={onRemovePicture}
        building={building}
      />
    </React.Fragment>
  );
}
