"use client";

import { Button, SelectField, SelectItem } from "@nclarity/ui";
import { Controller, FormProvider } from "react-hook-form";

import { TelemetryForm } from "@/app/(authorized)/devices/simulator/_core/components/telemetry";
import { TelemetryCalculations } from "@/app/(authorized)/devices/simulator/_core/components/telemetryCalculations";
import { telemetryCalculationsStore } from "@/app/(authorized)/devices/simulator/_core/hooks/useTelemetryCalculations";
import { SimulationFormValues } from "@/app/(authorized)/devices/simulator/_core/validations";
import { useDeviceSimulator } from "../hooks/useDeviceSimulator";

export function DeviceSimulatorFeature() {
  const { corporationsQuery, form, pulsesOptions, onSubmit, sendDataMutation } =
    useDeviceSimulator();

  return (
    <div className="my-6 rounded-md bg-white p-4 shadow-md">
      <FormProvider {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="grid w-1/2 items-center">
            <Controller<SimulationFormValues>
              name="corporateId"
              render={({ field, fieldState }) => (
                <SelectField
                  ref={field.ref}
                  isFullWidth
                  margin="normal"
                  label="Corporate"
                  name={field.name}
                  value={(field.value as string) ?? ""}
                  invalid={!!fieldState.error}
                  helperText={fieldState.error?.message}
                  onValueChange={(newValue) => field.onChange(newValue)}
                >
                  {corporationsQuery.data?.map((corporate) => (
                    <SelectItem key={corporate.id} value={`${corporate.id}`}>
                      {corporate.companyName}
                    </SelectItem>
                  ))}
                </SelectField>
              )}
            />
            {pulsesOptions.length > 0 ? (
              <Controller<SimulationFormValues>
                name="equipmentId"
                render={({ field, fieldState }) => (
                  <SelectField
                    ref={field.ref}
                    isFullWidth
                    margin="normal"
                    label="Pulse"
                    name={field.name}
                    value={(field.value as string) ?? ""}
                    invalid={!!fieldState.error}
                    helperText={fieldState.error?.message}
                    onValueChange={field.onChange}
                  >
                    {pulsesOptions.map((equipment) => (
                      <SelectItem key={equipment.id} value={equipment.id}>
                        {equipment.pulseId}
                      </SelectItem>
                    ))}
                  </SelectField>
                )}
              />
            ) : null}
          </div>
          <div className="grid items-center">
            <TelemetryForm>
              <Button
                type="button"
                variant="outlined"
                className="mr-4"
                onClick={() => {
                  telemetryCalculationsStore.setState(() => ({
                    shouldCalculate: true,
                  }));
                }}
              >
                Calculate Data
              </Button>
              <Button type="submit" disabled={sendDataMutation.isLoading}>
                Send Data
              </Button>
            </TelemetryForm>
          </div>
        </form>
        <TelemetryCalculations />
      </FormProvider>
    </div>
  );
}
