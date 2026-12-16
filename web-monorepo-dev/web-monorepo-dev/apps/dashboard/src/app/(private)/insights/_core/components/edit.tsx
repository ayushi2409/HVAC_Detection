"use client";

import { Button } from "@nclarity/ui";
import { CompositeRule } from "@nclarityai/contracts";
import { FormProvider } from "react-hook-form";

import Loader from "@/components/loader/Loader";
import { useEditInsight } from "../hooks/useEditInsight";
import { CustomInsightsAlertForm } from "./alert";
import { CustomInsightsSetForm } from "./sets";

export function EditInsightFeature(props: { rule?: CompositeRule }) {
  const { rule } = props;
  const { form, ruleDetailQuery, onSubmit } = useEditInsight(rule);

  const formDirty = Object.keys(form.formState.dirtyFields).length > 0;

  if (ruleDetailQuery.isLoading) {
    return <Loader />;
  }

  if (ruleDetailQuery.data === undefined && ruleDetailQuery.isSuccess) {
    return <div>Rule not found</div>;
  }

  return (
    <FormProvider {...form}>
      {/* <AwayNavigationPrompt> */}
      <form noValidate onSubmit={onSubmit}>
        <header className="mb-8 flex flex-row justify-between">
          <h1 className="leading-1 my-0 ml-4 text-5xl font-bold">
            Edit {ruleDetailQuery.data?.alert.name ?? ""} Insight
          </h1>
          <div>
            <Button
              size="medium"
              className="ml-2 min-w-[250px]"
              type="submit"
              disabled={!formDirty}
            >
              Update Insight
            </Button>
          </div>
        </header>
        <div className="rounded-lg bg-white p-4 pt-8 shadow-sm">
          <CustomInsightsSetForm />
          <hr className="my-8 border-0 border-t border-solid border-gray-200" />
          <CustomInsightsAlertForm />
        </div>
      </form>
      {/* </AwayNavigationPrompt> */}
    </FormProvider>
  );
}
