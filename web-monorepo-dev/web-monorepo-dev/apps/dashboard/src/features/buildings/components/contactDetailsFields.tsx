/* eslint-disable react/jsx-sort-props */
/* eslint-disable padding-line-between-statements */
"use client";

import { TextField } from "@nclarity/ui";
import { Controller } from "react-hook-form";

import {
  deleteFormatNumber,
  formatPhoneNumber,
} from "../../customer-list/helpers/index";

export function ContactDetailsFields() {
  return (
    <div className="mt-2 border-t border-gray-200 pt-6">
      <p className="mb-3 text-xs text-gray-500">Contact Details</p>

      <Controller
        name="contactInfo.name"
        render={({ field, fieldState }) => (
          <div className="mb-4">
            <TextField
              ref={field.ref}
              isFullWidth
              required
              fieldSize="small"
              margin="dense"
              label="Contact Name"
              LabelProps={{ className: "text-sm" }}
              placeholder="Contact Name"
              invalid={Boolean(fieldState.error)}
              helperText={fieldState.error?.message}
              value={(field.value as string) ?? ""}
              onChange={field.onChange}
              onBlur={field.onBlur}
            />
          </div>
        )}
      />

      <Controller
        name="contactInfo.email"
        render={({ field, fieldState, formState }) => (
          <div className="mb-4">
            <TextField
              ref={field.ref}
              isFullWidth
              required
              fieldSize="small"
              margin="dense"
              type="email"
              label="Email Address"
              LabelProps={{ className: "text-sm" }}
              placeholder="Email Address"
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
        name="contactInfo.phone"
        render={({ field, fieldState, formState }) => {
          const formattedNumber = formatPhoneNumber(field.value ?? undefined);
          return (
            <div className="mb-4">
              <TextField
                ref={field.ref}
                isFullWidth
                required
                value={formattedNumber}
                fieldSize="small"
                margin="dense"
                type="tel"
                label="Phone Number"
                LabelProps={{ className: "text-sm" }}
                placeholder="Contact Number"
                invalid={Boolean(fieldState.error)}
                helperText={fieldState.error?.message}
                disabled={formState.isSubmitting}
                onBlur={field.onBlur}
                onChange={(event) => {
                  field.onChange(deleteFormatNumber(event.target.value));
                }}
              />
            </div>
          );
        }}
      />
    </div>
  );
}
