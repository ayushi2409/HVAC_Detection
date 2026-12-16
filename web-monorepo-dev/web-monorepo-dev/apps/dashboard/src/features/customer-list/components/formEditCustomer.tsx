"use client";

import { TextField, Typography } from "@mui/material";
import { Fragment } from "react";
import { Controller, FormProvider } from "react-hook-form";

import Button from "../../../components/common/Button";
import { ImageField } from "../../../components/imagePreview";
import Loader from "../../../components/loader/Loader";
import { deleteFormatNumber, formatPhoneNumber } from "../helpers";
import { useEditCustomer } from "../hooks/useEditCustomer";

function FormEditCustomer() {
  const { form, onSubmit, onFileChange, customerQuery } = useEditCustomer();

  return (
    <Fragment>
      {customerQuery.isLoading ? <Loader /> : null}
      {customerQuery.isSuccess ? (
        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <header className="flex justify-between">
              <Typography variant="h2">Customers / Edit customer</Typography>
              <div>
                <Button
                  size="large"
                  classes={{ root: "min-w-[250px] max-h-11" }}
                  type="submit"
                >
                  Update Customer
                </Button>
              </div>
            </header>
            <div className="mt-8 grid max-w-lg gap-6">
              <section className="rounded-lg bg-white p-4 shadow-md">
                <Typography variant="h5" color="primary" className="mb-4">
                  General
                </Typography>
                <Controller
                  control={form.control}
                  name="name"
                  render={({ field, fieldState }) => (
                    <TextField
                      required
                      fullWidth
                      size="small"
                      label="Name"
                      variant="outlined"
                      margin="dense"
                      value={field.value}
                      name={field.name}
                      inputRef={field.ref}
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                      InputLabelProps={{
                        shrink: true,
                      }}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                    />
                  )}
                />
                <div className="mt-4">
                  <Controller
                    name="logo"
                    render={({ field, fieldState }) => {
                      return (
                        <ImageField
                          ref={field.ref}
                          label="Logo"
                          alt={customerQuery.data?.name as string}
                          imageSrc={customerQuery.data?.logo as string}
                          defaultValue={field.value}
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
                  render={({ field, fieldState }) => (
                    <TextField
                      fullWidth
                      size="small"
                      label="Representative"
                      variant="outlined"
                      value={field.value ?? ""}
                      inputRef={field.ref}
                      name={field.name}
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                      margin="normal"
                      InputLabelProps={{
                        shrink: true,
                      }}
                      onBlur={field.onBlur}
                      onChange={field.onChange}
                    />
                  )}
                />
                <Controller
                  control={form.control}
                  name="phone"
                  render={({ field, fieldState }) => {
                    const formattedNumber = formatPhoneNumber(
                      field.value ?? "",
                    );

                    return (
                      <TextField
                        fullWidth
                        size="small"
                        label="Phone"
                        variant="outlined"
                        type="text"
                        name={field.name}
                        value={formattedNumber}
                        inputRef={field.ref}
                        error={!!fieldState.error}
                        helperText={fieldState.error?.message}
                        margin="normal"
                        InputLabelProps={{
                          shrink: true,
                        }}
                        onBlur={field.onBlur}
                        onChange={(event) => {
                          field.onChange(
                            deleteFormatNumber(event.target.value),
                          );
                        }}
                      />
                    );
                  }}
                />
                <Controller
                  control={form.control}
                  name="email"
                  render={({ field, fieldState }) => (
                    <TextField
                      fullWidth
                      variant="outlined"
                      size="small"
                      label="Email"
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                      value={field.value ?? ""}
                      name={field.name}
                      inputRef={field.ref}
                      margin="normal"
                      InputLabelProps={{
                        shrink: true,
                      }}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                    />
                  )}
                />
              </section>
            </div>
          </form>
        </FormProvider>
      ) : null}
    </Fragment>
  );
}

export default FormEditCustomer;
