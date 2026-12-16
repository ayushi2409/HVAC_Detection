import { Button, SelectField, SelectItem, TextField } from "@nclarity/ui";
import { Fragment, useMemo } from "react";
import { Controller } from "react-hook-form";

import { useDeviceTemplatesQuery } from "@/app/(authorized)/devices/config/_core/queries/useGetDeviceTemplates";
import { useGetAllCorporationsQuery } from "@/core/queries/useGetAllAccounts.queries";
import { DeviceFormAttributes } from "../hooks/useAddDevice";

type AccountFormProps = {
  onClose: () => void;
  isLoading?: boolean;
  editingMode?: boolean;
};

export default function DeviceForm(props: AccountFormProps) {
  const { onClose, isLoading = false, editingMode = false } = props;
  const corporationsQuery = useGetAllCorporationsQuery();
  const deviceTypes = useDeviceTemplatesQuery();

  const deviceTypeOptions = useMemo(() => {
    if (!deviceTypes.data) return [];

    return deviceTypes.data.map((item) => ({
      value: item.id,
      label: item.name,
    }));
  }, [deviceTypes.data]);

  return (
    <Fragment>
      <Controller<DeviceFormAttributes>
        name="deviceId"
        render={({ field, fieldState, formState }) => (
          <TextField
            ref={field.ref}
            isFullWidth
            isRequired
            name="deviceId"
            label="Device ID"
            value={field.value ?? formState.defaultValues?.deviceId}
            margin="dense"
            invalid={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
            required={!editingMode}
            disabled={editingMode}
            autoComplete="off"
            onChange={field.onChange}
            onBlur={field.onBlur}
          />
        )}
      />
      <Controller<DeviceFormAttributes>
        name="typeId"
        render={({ field, fieldState, formState }) => (
          <SelectField
            ref={field.ref}
            isFullWidth
            name={field.name}
            invalid={Boolean(fieldState.error)}
            required={!editingMode}
            disabled={editingMode}
            label="Device Type"
            margin="dense"
            value={(field.value as string) ?? formState.defaultValues?.typeId}
            onValueChange={field.onChange}
            onBlur={field.onBlur}
          >
            {deviceTypeOptions.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectField>
        )}
      />
      <Controller<DeviceFormAttributes>
        name="corporateId"
        render={({ field, fieldState, formState }) => (
          <SelectField
            ref={field.ref}
            isFullWidth
            name={field.name}
            invalid={Boolean(fieldState.error)}
            required={!editingMode}
            disabled={editingMode}
            label="Corporate"
            margin="dense"
            value={`${field.value ?? formState.defaultValues?.corporateId}`}
            onValueChange={field.onChange}
            onBlur={field.onBlur}
          >
            {corporationsQuery.data
              ? corporationsQuery.data.map((item) => (
                  <SelectItem key={item.id} value={`${item.id}`}>
                    {item.companyName}
                  </SelectItem>
                ))
              : null}
          </SelectField>
        )}
      />
      <div className="mt-6 flex items-center justify-center space-x-2">
        <Button
          type="reset"
          variant="outlined"
          className="min-w-[100px]"
          onClick={onClose}
        >
          Close
        </Button>
        <Button type="submit" className="min-w-[100px]" disabled={isLoading}>
          Save
        </Button>
      </div>
    </Fragment>
  );
}
