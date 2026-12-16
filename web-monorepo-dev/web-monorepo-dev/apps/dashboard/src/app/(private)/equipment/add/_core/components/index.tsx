"use client";

import { Button } from "@nclarity/ui";
import { useRouter } from "next/navigation";
import { FormProvider } from "react-hook-form";

import { useGetAllCustomersQuery } from "@/core/queries/customers.queries";
import type { GetAllCustomersResponseData } from "@/core/services/customers.service";
import { useMainPageForEquipmentAdd } from "../hooks/useMainPage";
import { BuildingSection } from "./building";
import { CustomerSection } from "./customer";
import { PulseSelectorSection } from "./pulse";

export function EquipmentAddFeature(props: {
  customers: GetAllCustomersResponseData;
}) {
  const { customers } = props;

  useGetAllCustomersQuery({
    initialData: {
      data: customers,
      status: "OK",
    },
  });

  const { form, onSubmit } = useMainPageForEquipmentAdd();
  const { formState } = form;
  const router = useRouter();

  return (
    <FormProvider {...form}>
      <form noValidate onSubmit={onSubmit}>
        <CustomerSection customers={customers} />
        <BuildingSection />
        <PulseSelectorSection />

        <div className="mt-4 flex justify-around">
          <Button
            variant="outlined"
            disabled={formState.isSubmitting}
            onClick={() => {
              router.push("/equipment");
            }}
          >
            Cancel
          </Button>
          <Button disabled={formState.isSubmitting} type="submit">
            Continue
          </Button>
        </div>
      </form>
    </FormProvider>
  );
}
