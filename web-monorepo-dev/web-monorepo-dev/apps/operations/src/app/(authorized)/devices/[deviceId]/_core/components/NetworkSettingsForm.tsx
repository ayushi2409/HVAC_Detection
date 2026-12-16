"use client";

import { Banner, Button, TextField } from "@nclarity/ui";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  FormControlLabel,
  RadioGroup as MuiRadioGroup,
  Radio,
} from "@mui/material";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { useNetworkConfigQuery } from "../queries/useNetworkConfigQuery";
import { useUpdateNetworkConfigMutation } from "../queries/useUpdateNetworkConfigMutation";

const ADDRESS_FIELD_LABELS = {
  ip: "IP Address",
  subnet: "Subnet Mask",
  gateway: "Gateway",
  dns: "DNS",
} as const;

const ADDRESS_FIELDS = Object.keys(
  ADDRESS_FIELD_LABELS,
) as (keyof typeof ADDRESS_FIELD_LABELS)[];

const networkSettingsSchema = z
  .object({
    mode: z.enum(["dhcp", "static"]),
    ip: z.string(),
    subnet: z.string(),
    gateway: z.string(),
    dns: z.string(),
  })
  .superRefine((values, ctx) => {
    if (values.mode !== "static") {
      return;
    }

    // This app's zod (3.20.2) predates the built-in `.ip()` string validator
    // (added in zod 3.23), unlike the backend — so the same IPv4 shape is
    // validated here via regex instead of `z.string().ip({ version: 'v4' })`.
    const ipv4Pattern =
      /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/;

    for (const field of ADDRESS_FIELDS) {
      if (!ipv4Pattern.test(values[field])) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [field],
          message: `Enter a valid ${ADDRESS_FIELD_LABELS[field]}`,
        });
      }
    }
  });

export type NetworkSettingsFormValues = z.infer<typeof networkSettingsSchema>;

type NetworkSettingsFormProps = {
  deviceId: string;
  onCancel: () => void;
  onSubmit?: (values: NetworkSettingsFormValues) => void;
};

export function NetworkSettingsForm({
  deviceId,
  onCancel,
  onSubmit,
}: NetworkSettingsFormProps) {
  const form = useForm<NetworkSettingsFormValues>({
    resolver: zodResolver(networkSettingsSchema),
    defaultValues: {
      mode: "dhcp",
      ip: "",
      subnet: "",
      gateway: "",
      dns: "",
    },
  });

  const { data: currentConfig, isLoading: isLoadingCurrentConfig } =
    useNetworkConfigQuery(deviceId);

  const updateNetworkConfigMutation = useUpdateNetworkConfigMutation(deviceId);

  useEffect(() => {
    if (!currentConfig) return;

    form.reset({
      mode: currentConfig.mode ?? "dhcp",
      ip: currentConfig.ip ?? "",
      subnet: currentConfig.subnet ?? "",
      gateway: currentConfig.gateway ?? "",
      dns: currentConfig.dns ?? "",
    });
  }, [currentConfig, form]);

  const mode = form.watch("mode");
  const isStatic = mode === "static";

  const handleSubmit = form.handleSubmit((values) => {
    updateNetworkConfigMutation.mutate(values, {
      onSuccess: (result) => {
        if (result.status !== "Failed") {
          onSubmit?.(values);
        }
      },
    });
  });

  return (
    <form
      noValidate
      className="flex w-full flex-col gap-4"
      onSubmit={handleSubmit}
    >
      <div>
        <h2 className="my-0 text-base font-semibold text-gray-900">
          Update Network Settings
        </h2>
      </div>

      <Banner variant="warning" dismissible={false}>
        Network changes persist immediately. Invalid settings may require
        physical access to recover.
      </Banner>

      {isLoadingCurrentConfig ? (
        <p className="m-0 text-sm text-gray-600">
          Reading current network configuration from device…
        </p>
      ) : null}

      <div className="flex items-center gap-10">
        <h3 className="m-0 text-base">Network Mode:</h3>
        <Controller
          name="mode"
          control={form.control}
          render={({ field }) => (
            <MuiRadioGroup
              row
              value={field.value}
              onChange={(_event, value) =>
                field.onChange(value as "dhcp" | "static")
              }
            >
              <FormControlLabel value="dhcp" control={<Radio />} label="DHCP" />
              <FormControlLabel
                value="static"
                control={<Radio />}
                label="Static"
              />
            </MuiRadioGroup>
          )}
        />
      </div>

      {isStatic ? (
        <div>
          <Controller
            name="ip"
            control={form.control}
            render={({ field, fieldState }) => (
              <TextField
                ref={field.ref}
                className="mb-5"
                name={field.name}
                label="IP Address"
                placeholder="192.168.1.50"
                value={field.value}
                invalid={Boolean(fieldState.error)}
                helperText={fieldState.error?.message}
                onChange={field.onChange}
              />
            )}
          />
          <Controller
            name="subnet"
            control={form.control}
            render={({ field, fieldState }) => (
              <TextField
                ref={field.ref}
                className="mb-5"
                name={field.name}
                label="Subnet Mask"
                placeholder="255.255.255.0"
                value={field.value}
                invalid={Boolean(fieldState.error)}
                helperText={fieldState.error?.message}
                onChange={field.onChange}
              />
            )}
          />
          <Controller
            name="gateway"
            control={form.control}
            render={({ field, fieldState }) => (
              <TextField
                ref={field.ref}
                className="mb-5"
                name={field.name}
                label="Gateway"
                placeholder="192.168.1.1"
                value={field.value}
                invalid={Boolean(fieldState.error)}
                helperText={fieldState.error?.message}
                onChange={field.onChange}
              />
            )}
          />
          <Controller
            name="dns"
            control={form.control}
            render={({ field, fieldState }) => (
              <TextField
                ref={field.ref}
                className="mb-5"
                name={field.name}
                label="DNS"
                placeholder="8.8.8.8"
                value={field.value}
                invalid={Boolean(fieldState.error)}
                helperText={fieldState.error?.message}
                onChange={field.onChange}
              />
            )}
          />
        </div>
      ) : (
        <p className="my-0 text-sm text-gray-600">
          The device will obtain networking automatically.
        </p>
      )}

      <div className="flex items-center justify-end gap-2 border-x-0 border-b-0 border-t border-solid border-gray-200 pt-4">
        <Button
          type="button"
          variant="outlined"
          disabled={updateNetworkConfigMutation.isLoading}
          onClick={onCancel}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="filled"
          isLoading={updateNetworkConfigMutation.isLoading}
          disabled={
            updateNetworkConfigMutation.isLoading || isLoadingCurrentConfig
          }
        >
          Apply Settings
        </Button>
      </div>
    </form>
  );
}
