import { TextField } from "@nclarity/ui";

import type { FormErrors, FormValues } from "../types/types";

type CredentialsFieldsProps = {
  fields: FormValues;
  errors: FormErrors;
  disabled: boolean;
  onChange: (field: keyof FormValues, value: string) => void;
};

export default function CredentialsFields({
  fields,
  errors,
  disabled,
  onChange,
}: CredentialsFieldsProps) {
  return (
    <div className="flex flex-col gap-4">
      <TextField
        required
        label="Client ID"
        placeholder="Enter your Client ID"
        value={fields.clientId}
        maxLength={32}
        disabled={disabled}
        invalid={!!errors.clientId}
        helperText={errors.clientId}
        className="my-0 p-0"
        LabelProps={{
          className:
            "static mb-2 bg-transparent px-0 text-sm font-medium text-gray-700",
        }}
        onChange={(e) => onChange("clientId", e.target.value)}
      />
      <TextField
        required
        label="Client Secret"
        placeholder="Enter your Client Secret"
        type="password"
        value={fields.clientSecret}
        disabled={disabled}
        invalid={!!errors.clientSecret}
        helperText={errors.clientSecret}
        className="my-0 p-0"
        LabelProps={{
          className:
            "static mb-2 bg-transparent px-0 text-sm font-medium text-gray-700",
        }}
        onChange={(e) => onChange("clientSecret", e.target.value)}
      />
      <TextField
        required
        label="Tenant ID"
        placeholder="XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX"
        value={fields.tenantId}
        disabled={disabled}
        invalid={!!errors.tenantId}
        helperText={errors.tenantId}
        className="my-0 p-0"
        LabelProps={{
          className:
            "static mb-2 bg-transparent px-0 text-sm font-medium text-gray-700",
        }}
        onChange={(e) => onChange("tenantId", e.target.value)}
      />
    </div>
  );
}
