"use client";

import { FormProvider } from "react-hook-form";

// import { AwayNavigationPrompt } from "../../equipment-edit/components/awayNavigationConfirm";
import { useCreateInsight } from "../hooks/useCustomInsightsModal";

export function CreateInsightFeature(props: { children: React.ReactNode }) {
  const { children } = props;
  const { form, onSubmit, onReset } = useCreateInsight();

  console.log("formErrors", form.formState.errors);

  return (
    <FormProvider {...form}>
      {/* <AwayNavigationPrompt> */}
      <form noValidate onSubmit={onSubmit} onReset={onReset}>
        {children}
      </form>
      {/* </AwayNavigationPrompt> */}
    </FormProvider>
  );
}
