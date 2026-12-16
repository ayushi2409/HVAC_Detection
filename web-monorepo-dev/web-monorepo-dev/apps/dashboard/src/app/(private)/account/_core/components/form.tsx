import {
  CreatableMultiSelect,
  SelectField,
  SelectItem,
  TextField,
} from "@nclarity/ui";
import { compact } from "lodash";
import { Controller, useFormContext } from "react-hook-form";

import { useRegionsCreatable } from "@/app/(private)/account/_core/hooks/useRegionsCreatable";
import useAuthenticationContext from "@/core/contexts/Authentication/useAuthenticationContext";
import { useGetRegionsQuery } from "@/core/queries/regions.queries";
import { UserCreationFormValues, UserRolesMap } from "../types";

type UserFormProps = {
  editingMode?: boolean;
  isLoading?: boolean;
  onClose: () => void;
};

export function UserForm(props: UserFormProps) {
  const { isLoading: isLoadingProp, editingMode } = props;
  const { control } = useFormContext<UserCreationFormValues>();
  const { user } = useAuthenticationContext();
  const { data: regionsResponse, isLoading: isLoadingRegions } =
    useGetRegionsQuery();

  const { optimisticCreatedRegion, createRegion, deleteRegion } =
    useRegionsCreatable();

  const options = UserRolesMap[user.data?.role || "Technician"];

  return (
    <form noValidate autoComplete="off">
      <div className="flex flex-col gap-5">
        <Controller
          control={control}
          name="fullName"
          render={({ field, fieldState }) => (
            <TextField
              {...field}
              ref={field.ref}
              isFullWidth
              required
              margin="dense"
              fieldSize="medium"
              label="Full Name"
              invalid={!!fieldState.error}
              helperText={fieldState.error?.message}
              isRequired={!editingMode}
              disabled={editingMode}
            />
          )}
        />
        <Controller
          control={control}
          name="email"
          render={({ field, fieldState }) => (
            <TextField
              {...field}
              ref={field.ref}
              isFullWidth
              required
              margin="dense"
              fieldSize="medium"
              label="Email"
              invalid={!!fieldState.error}
              helperText={fieldState.error?.message}
              isRequired={!editingMode}
              disabled={editingMode}
            />
          )}
        />

        <Controller<UserCreationFormValues>
          name="role"
          render={({ field, fieldState }) => (
            <SelectField
              isFullWidth
              margin="dense"
              label="Role"
              name={field.name}
              value={field.value.toString()}
              invalid={Boolean(fieldState.error)}
              helperText={fieldState.error?.message}
              defaultValue=""
              required={!editingMode}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
            >
              {Object.entries(options).map(([roleKey, roleName]) => (
                <SelectItem key={roleKey} value={roleKey}>
                  {roleName}
                </SelectItem>
              ))}
            </SelectField>
          )}
        />
        <div>
          <Controller<UserCreationFormValues>
            name="regions"
            render={({ field, fieldState }) => {
              const regionsOptions = compact([
                ...(regionsResponse ?? []),
                optimisticCreatedRegion.current,
              ]).map((r) => ({ label: r.name, value: r.id }));

              return (
                <CreatableMultiSelect
                  label="Regions"
                  placeholder="Select or create a region"
                  className="mb-4"
                  value={field.value as string[]}
                  options={regionsOptions}
                  isLoading={isLoadingRegions || isLoadingProp}
                  disabled={isLoadingProp}
                  invalid={!!fieldState.error}
                  helperText={fieldState.error?.message}
                  required={!editingMode}
                  onChange={field.onChange}
                  onCreate={(name) => {
                    createRegion(name, field.onChange);
                  }}
                  onRemove={(id) => {
                    deleteRegion(id, field.onChange);
                  }}
                />
              );
            }}
          />
        </div>
      </div>
    </form>
  );
}
