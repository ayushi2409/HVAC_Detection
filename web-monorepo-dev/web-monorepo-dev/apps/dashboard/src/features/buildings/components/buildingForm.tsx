/* eslint-disable react/jsx-sort-props */
"use client";

import { FormProvider, UseFormReturn } from "react-hook-form";

import { BuildOpsMapping } from "@/app/(private)/buildings/_core/components/buildOpsMapping";
import { env } from "@/env/client";
import Loader from "../../../components/loader/Loader";
import useAuthenticationContext from "../../../core/contexts/Authentication/useAuthenticationContext";
import { useGetAllCustomersQuery } from "../../../core/queries/customers.queries";
import { BuildingFormSchema } from "../validations/buildingFormSchema";
import { BuildingAddressSection } from "./buildingAddressSection";
import { BuildingFormHeader } from "./buildingFormHeader";
import { BuildingProfileFields } from "./buildingProfileFields";
import { ContactDetailsFields } from "./contactDetailsFields";

type BuildingFormProps = {
  form: UseFormReturn<BuildingFormSchema>;
  onSubmit: (values: BuildingFormSchema) => void | Promise<unknown>;
  onFileChange: (file: File) => void;
  fileError: string | null;
  title: string;
  submitLabel: string;
  onRemovePicture?: () => void;
  onSiteChange?: (siteId: string | null, siteName: string | null) => void;
  building?: {
    name: string;
    image?: string | null;
  };
};

export default function BuildingForm({
  form,
  onSubmit,
  onFileChange,
  fileError,
  title,
  submitLabel,
  onRemovePicture,
  onSiteChange,
  building,
}: BuildingFormProps) {
  const customerQuery = useGetAllCustomersQuery();
  const { user } = useAuthenticationContext();

  if (customerQuery.isLoading) return <Loader />;
  if (customerQuery.isError) return <div>error trying to load customers</div>;
  if (!customerQuery.data?.data) return <div>no data</div>;

  return (
    <FormProvider {...form}>
      <form
        noValidate
        autoComplete="off"
        onSubmit={form.handleSubmit(onSubmit)}
        className="min-h-screen bg-gray-50 pb-12"
      >
        <BuildingFormHeader title={title} submitLabel={submitLabel} />

        <div className="px-15 py-15">
          <section className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
            <div className="grid grid-cols-2 gap-8">
              <div>
                <BuildingProfileFields
                  customers={customerQuery.data.data}
                  regions={user.data?.regions ?? []}
                  onFileChange={onFileChange}
                  fileError={fileError}
                  onRemovePicture={onRemovePicture}
                  building={building}
                />
                <ContactDetailsFields />
              </div>
              <div>
                <BuildingAddressSection />
                <BuildOpsMapping onSiteChange={onSiteChange} />
              </div>
            </div>
          </section>
        </div>
      </form>

      {env.NEXT_PUBLIC_MODE === "localhost" ? (
        <div className="mx-auto mt-8 max-w-2xl px-6">
          <pre className="my-6 overflow-auto rounded bg-gray-100 p-4 text-xs">
            {JSON.stringify(form.watch(), null, 2)}
          </pre>
          <hr />
          <pre className="my-6 overflow-auto rounded bg-gray-100 p-4 text-xs">
            {JSON.stringify(form.formState.errors, null, 2)}
          </pre>
        </div>
      ) : null}
    </FormProvider>
  );
}
