import { TextField } from "@nclarity/ui";
import { Controller } from "react-hook-form";

import { TelemetryHistoryFormValues } from "../../../../../features/telemetry-history/validations";

export function TelemetryHistoryDatesSelector() {
  return (
    <div className="container mx-auto mt-6">
      <div className="mx-auto grid max-w-md grid-cols-2 gap-4">
        <Controller<TelemetryHistoryFormValues>
          name="dateFrom"
          render={({ field, fieldState }) => (
            <TextField
              ref={field.ref}
              isFullWidth
              isRequired
              margin="normal"
              label="From"
              type="date"
              fieldSize="small"
              name={field.name}
              value={field.value ?? ""}
              invalid={!!fieldState.error}
              helperText={fieldState.error?.message}
              onChange={field.onChange}
            />
          )}
        />
        <Controller<TelemetryHistoryFormValues>
          name="dateTo"
          render={({ field, fieldState }) => (
            <TextField
              ref={field.ref}
              isFullWidth
              margin="normal"
              fieldSize="small"
              label="To"
              type="date"
              name={field.name}
              value={field.value ?? ""}
              invalid={!!fieldState.error}
              helperText={fieldState.error?.message}
              onChange={field.onChange}
            />
          )}
        />
      </div>
    </div>
  );
}
