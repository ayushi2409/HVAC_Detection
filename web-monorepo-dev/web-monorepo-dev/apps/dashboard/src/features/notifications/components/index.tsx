"use client";

import { Button } from "@nclarity/ui";
import { FormProvider } from "react-hook-form";

import { useUserPreferences } from "../hooks/useCreateUserPreference";
import { Severity } from "./Severity";
import { Availability } from "./availability/Availability";
import { Insights } from "./insights/Insights";
import { LocationAndEquipment } from "./locationAndEquipment/index";
import { NotificationType } from "./notificationType";

export function Notifications() {
  const { form, onSubmit } = useUserPreferences();

  if (!form.formState.isValid) {
    console.group(
      "%cNotifications Form Validations",
      "background-color: green;",
    );
    console.log(form.formState.errors);
    console.groupEnd();
  }

  return (
    <FormProvider {...form}>
      <form
        noValidate
        autoComplete="off"
        onSubmit={form.handleSubmit(onSubmit)}
      >
        <div className="flex w-full flex-row justify-between">
          <div>
            <h1 className="m-0 text-5xl font-bold text-black/80">
              Notifications
            </h1>
            <p className="mb-4">
              All settings on this page are for the active user.
            </p>
          </div>
          <Button
            type="submit"
            size="medium"
            className="max-h-11 min-w-[250px]"
            disabled={!form.formState.isDirty}
          >
            Save
          </Button>
        </div>
        <section className="grid grid-cols-12 gap-4">
          <div className="col-span-4 gap-4 sm:col-span-6 md:col-span-4">
            <NotificationType />
            <Availability />
          </div>
          <LocationAndEquipment />
          <div className="col-span-4 gap-4 sm:col-span-6 md:col-span-4">
            <Severity />
            <Insights />
          </div>
        </section>
      </form>
    </FormProvider>
  );
}
