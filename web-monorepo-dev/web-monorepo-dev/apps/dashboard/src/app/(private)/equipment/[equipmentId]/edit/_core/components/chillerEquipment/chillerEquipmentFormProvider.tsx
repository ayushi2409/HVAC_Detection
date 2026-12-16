"use client";

import { Button } from "@nclarity/ui";
import { zodResolver } from "@hookform/resolvers/zod";
import { useParams, useSearchParams } from "next/navigation";
import { FormProvider, useForm } from "react-hook-form";

import ClientOnlyPortal from "@/components/clientOnlyPortal";
import { useGetEquipmentByIdQuery } from "@/core/queries/equipment.queries";
import useGetEquipmentProfileQuery from "@/core/queries/equipmentProfile.queries";
import { useChillerSystem } from "../../hooks/useChillerSystem";
import { transformToChillerEquipmentForm } from "../../transformers/transformToChillerEquipmentForm";
import {
  ChillerEquipmentInputFormShape,
  ChillerEquipmentOutputFormShape,
  chillerEquipmentFormSchema,
} from "../../validations/chillerEquipmentFormSchema";

export function ChillerEquipmentFormProvider(props: {
  children: React.ReactNode;
}) {
  const { children } = props;
  const searchParams = useSearchParams();
  const params = useParams<{ equipmentId: string }>();
  const equipmentProfileId = searchParams.get("equipmentProfileId");
  const equipmentQuery = useGetEquipmentByIdQuery(params.equipmentId);

  const initialData = equipmentQuery.data?.profile;

  const equipmentProfile = useGetEquipmentProfileQuery(
    equipmentProfileId as string,
    {
      initialData,
    },
  );

  const defaultValues = transformToChillerEquipmentForm(equipmentQuery.data!);
  const { onSubmit } = useChillerSystem(equipmentProfile.data);

  const form = useForm<
    ChillerEquipmentInputFormShape,
    unknown,
    ChillerEquipmentOutputFormShape
  >({
    defaultValues,
    resolver: zodResolver(chillerEquipmentFormSchema),
  });

  const areThereDirtyFields =
    Object.keys(form.formState.dirtyFields).length > 0;

  if (!form.formState.isValid) {
    console.group("%cEquipment Form Validation", "background-color: green;");
    console.log(form.formState.errors);
    console.groupEnd();
  }

  return (
    <FormProvider {...form}>
      <ClientOnlyPortal selector="#equipment-save-button">
        <Button
          type="button"
          disabled={!areThereDirtyFields || form.formState.isSubmitting}
          onClick={form.handleSubmit(onSubmit)}
        >
          Save
        </Button>
      </ClientOnlyPortal>
      {children}
    </FormProvider>
  );
}
