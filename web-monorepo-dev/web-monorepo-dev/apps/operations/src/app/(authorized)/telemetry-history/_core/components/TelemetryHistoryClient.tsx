"use client";

import { Button } from "@nclarity/ui";
import {
  FormControlLabel,
  FormGroup,
  FormHelperText,
  FormLabel,
  Radio,
  RadioGroup,
} from "@mui/material";
import { Controller, FormProvider } from "react-hook-form";

import { TelemetryHistoryFormValues } from "@/features/telemetry-history/validations";
import { useTelemetryHistory } from "../hooks/useTelemetryHistory";
import { TelemetryHistoryDatesSelector } from "./TelemetryHistoryDatesSelector";
import { TelemetryHistoryEquipmentSelector } from "./TelemetryHistoryEquipmentSelector";

export function TelemetryHistoryClient() {
  const { form, onSubmit } = useTelemetryHistory();

  return (
    <div className="-mx-2 rounded-md bg-white p-4 shadow-md">
      <form noValidate onSubmit={form.handleSubmit(onSubmit)}>
        <FormProvider {...form}>
          <TelemetryHistoryDatesSelector />
          <TelemetryHistoryEquipmentSelector />
          <div className="container mx-auto my-6">
            <div className="mx-auto max-w-md">
              <Controller<TelemetryHistoryFormValues>
                name="exportType"
                render={({ field }) => (
                  <FormGroup classes={{ root: "my-4" }}>
                    <FormLabel id="exportTypeSelector" className="my-2">
                      Export Type
                    </FormLabel>
                    <RadioGroup
                      aria-labelledby="exportTypeSelector"
                      defaultValue="CSV"
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                    >
                      <FormControlLabel
                        inputRef={field.ref}
                        name={field.name}
                        value="CSV"
                        control={<Radio />}
                        label="CSV File"
                      />
                    </RadioGroup>
                    <FormHelperText classes={{ root: "my-2" }}>
                      The CSV file will be sent to your email.
                    </FormHelperText>
                  </FormGroup>
                )}
              />
              <Button
                isFullWidth
                variant="filled"
                className="mt-4"
                type="submit"
              >
                Request Telemetry History
              </Button>
            </div>
          </div>
        </FormProvider>
      </form>
    </div>
  );
}
