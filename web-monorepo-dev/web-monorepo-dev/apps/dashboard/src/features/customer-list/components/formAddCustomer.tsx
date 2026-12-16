"use client";

import { TextField, Typography } from "@mui/material";
import { Controller, FormProvider } from "react-hook-form";

import Button from "../../../components/common/Button";
import { ImageField } from "../../../components/imagePreview";
import { deleteFormatNumber, formatPhoneNumber } from "../helpers";
import { useAddCustomer } from "../hooks/useAddCustomer";

function FormAddCustomer() {
  const { form, onSubmit, onFileChange } = useAddCustomer();

  return (
    <FormProvider {...form}>
      <form
        noValidate
        autoComplete="off"
        onSubmit={form.handleSubmit(onSubmit)}
      >
        <header className="flex flex-row justify-between">
          <Typography variant="h2">Customers / Add customer</Typography>
          <div>
            <Button
              type="submit"
              size="large"
              classes={{ root: "min-w-[250px] max-h-11" }}
            >
              Save customer
            </Button>
          </div>
        </header>
        <main className="mt-10 grid grid-cols-6 gap-4">
          <div className="col-span-2 grid w-full gap-4">
            <section className="rounded-lg bg-white p-4 shadow-md">
              <Typography variant="h5" color="primary" className="mb-4">
                General
              </Typography>
              <div className="w-98 flex flex-col">
                <Controller
                  control={form.control}
                  name="name"
                  render={({ field, fieldState, formState }) => (
                    <TextField
                      required
                      size="small"
                      label="Name"
                      variant="outlined"
                      margin="dense"
                      name={field.name}
                      value={field.value}
                      inputRef={field.ref}
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                      disabled={formState.isSubmitting}
                      InputLabelProps={{
                        shrink: true,
                      }}
                      onBlur={field.onBlur}
                      onChange={field.onChange}
                    />
                  )}
                />
              </div>
              <div className="mt-4">
                <Controller
                  name="logo"
                  render={({ field, fieldState }) => {
                    return (
                      <ImageField
                        ref={field.ref}
                        label="Logo"
                        alt="Add logo"
                        imageSrc=""
                        value={field.value}
                        error={!!fieldState.error}
                        helperText={fieldState.error?.message}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        onFileChange={onFileChange}
                      />
                    );
                  }}
                />
              </div>
            </section>
            <section className="rounded-lg bg-white p-4 shadow-md">
              <Typography variant="h5" color="primary" className="mb-4">
                Company contact
              </Typography>
              <Controller
                control={form.control}
                name="representative"
                render={({ field, fieldState, formState }) => (
                  <TextField
                    fullWidth
                    inputRef={field.ref}
                    size="small"
                    variant="outlined"
                    label="Representative"
                    margin="normal"
                    name={field.name}
                    value={field.value ?? ""}
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                    disabled={formState.isSubmitting}
                    InputLabelProps={{
                      shrink: true,
                    }}
                    onBlur={field.onBlur}
                    onChange={(event) => {
                      if (event.target.value === "") {
                        field.onChange({
                          ...event,
                          target: { ...event.target, value: undefined },
                        });

                        return;
                      }

                      field.onChange(event);
                    }}
                  />
                )}
              />
              <Controller
                control={form.control}
                name="phone"
                render={({ field, fieldState, formState }) => {
                  const formattedNumber = formatPhoneNumber(field.value ?? "");

                  return (
                    <TextField
                      fullWidth
                      size="small"
                      label="Phone"
                      variant="outlined"
                      margin="normal"
                      name={field.name}
                      value={formattedNumber}
                      inputRef={field.ref}
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                      disabled={formState.isSubmitting}
                      InputLabelProps={{
                        shrink: true,
                      }}
                      onBlur={field.onBlur}
                      onChange={(event) => {
                        if (event.target.value === "") {
                          field.onChange({
                            ...event,
                            target: { ...event.target, value: undefined },
                          });

                          return;
                        }

                        field.onChange(deleteFormatNumber(event.target.value));
                      }}
                    />
                  );
                }}
              />
              <Controller
                control={form.control}
                name="email"
                render={({ field, fieldState, formState }) => (
                  <TextField
                    fullWidth
                    size="small"
                    label="Email"
                    variant="outlined"
                    margin="normal"
                    inputRef={field.ref}
                    name={field.name}
                    value={field.value ?? ""}
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                    disabled={formState.isSubmitting}
                    InputLabelProps={{
                      shrink: true,
                    }}
                    onBlur={field.onBlur}
                    onChange={(event) => {
                      if (event.target.value === "") {
                        field.onChange({
                          ...event,
                          target: { ...event.target, value: undefined },
                        });

                        return;
                      }

                      field.onChange(event);
                    }}
                  />
                )}
              />
            </section>
          </div>
        </main>
      </form>
    </FormProvider>
  );
}

export default FormAddCustomer;
