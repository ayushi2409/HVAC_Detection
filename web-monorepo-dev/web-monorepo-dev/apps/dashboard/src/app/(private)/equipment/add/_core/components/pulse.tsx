import { SelectField, SelectItem, UiLink } from "@nclarity/ui";
import { Collapse } from "@mui/material";
import { EquipmentType } from "@nclarityai/contracts";
import { Controller, useFormContext } from "react-hook-form";

import { useGetAllDeviceQuery } from "@/app/(private)/devices/_core/queries";
import { EquipmentAddFormPrerequisites } from "../types";

export function PulseSelectorSection() {
  const { watch } = useFormContext();
  const unassignedPulseQuery = useGetAllDeviceQuery("Unassigned");

  const buildingWatcher = watch("buildingId");

  if (unassignedPulseQuery.data?.length === 0) {
    return (
      <Collapse in={!!buildingWatcher}>
        <Controller<EquipmentAddFormPrerequisites>
          name="kind"
          render={({ field, formState, fieldState }) => (
            <SelectField
              ref={field.ref}
              isFullWidth
              label="Equipment Type"
              fieldSize="small"
              margin="dense"
              invalid={Boolean(fieldState.error)}
              helperText={fieldState.error?.message}
              defaultValue={formState.defaultValues?.kind}
              disabled={formState.isSubmitting}
              name={field.name}
              value={field.value}
              className="mb-6 text-left"
              onValueChange={field.onChange}
              onBlur={field.onBlur}
            >
              <SelectItem value={EquipmentType.Packaged}>Packaged</SelectItem>
              <SelectItem value={EquipmentType.Chiller}>Chiller</SelectItem>
            </SelectField>
          )}
        />
        <div className="my-4">
          <p className="mb-4">
            There are no unassigned Pulses for this corporate. Please contact
            support.
          </p>
          <UiLink href="mailto:support@nclarity.com" className="my-4">
            Contact Support
          </UiLink>
        </div>
      </Collapse>
    );
  }

  const sortedPulses = unassignedPulseQuery.data
    ?.sort((a, b) => {
      return a.deviceId.localeCompare(b.deviceId);
    })
    .sort((a, b) => {
      const pulseIdNumberA = parseInt(a.deviceId.slice(0));
      const pulseIdNumberB = parseInt(b.deviceId.slice(0));

      return pulseIdNumberA - pulseIdNumberB;
    });

  return (
    <Collapse unmountOnExit in={!!buildingWatcher}>
      <Controller<EquipmentAddFormPrerequisites>
        name="deviceId"
        render={({ field, formState, fieldState }) => (
          <SelectField
            ref={field.ref}
            isFullWidth
            label="Pulse ID"
            fieldSize="small"
            margin="dense"
            invalid={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
            defaultValue={formState.defaultValues?.deviceId}
            disabled={formState.isSubmitting}
            name={field.name}
            value={field.value}
            className="mb-6 text-left"
            onValueChange={field.onChange}
            onBlur={field.onBlur}
          >
            {sortedPulses?.map((device) => (
              <SelectItem key={device.id} value={device.id}>
                {device.deviceId}
              </SelectItem>
            ))}
          </SelectField>
        )}
      />
      <Controller<EquipmentAddFormPrerequisites>
        name="kind"
        render={({ field, formState, fieldState }) => (
          <SelectField
            ref={field.ref}
            isFullWidth
            label="Equipment Type"
            fieldSize="small"
            margin="dense"
            invalid={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
            defaultValue={formState.defaultValues?.kind}
            disabled={formState.isSubmitting}
            name={field.name}
            value={field.value}
            className="mb-6 text-left"
            onValueChange={field.onChange}
            onBlur={field.onBlur}
          >
            <SelectItem value={EquipmentType.Packaged}>Packaged</SelectItem>
            <SelectItem value={EquipmentType.Chiller}>Chiller</SelectItem>
          </SelectField>
        )}
      />
      <div className="my-4">
        <p className="mb-4">
          Don&apos;t see the Pulse you&apos;re looking for?
        </p>
        <UiLink href="mailto:support@nclarity.com" className="my-4">
          Contact Support
        </UiLink>
      </div>
    </Collapse>
  );
}
