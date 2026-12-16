"use client";

import { Button } from "@nclarity/ui";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { useEffect } from "react";
import { FormProvider, useForm } from "react-hook-form";

import { useEquipmentProfile } from "@/app/(private)/equipment/[equipmentId]/edit/_core/hooks/useEquipmentProfile";
import { transformToEquipmentFormShape } from "@/app/(private)/equipment/[equipmentId]/edit/_core/transformers/toEquipmentFormShape";
import {
  EquipmentProfileInputFormShape,
  EquipmentProfileOutputFormShape,
  equipmentFormSchema,
} from "@/app/(private)/equipment/[equipmentId]/edit/_core/validations";
import ClientOnlyPortal from "@/components/clientOnlyPortal";
import { equipmentKeys } from "@/core/factories/queryKeys.factory";
import { useGetEquipmentByIdQuery } from "@/core/queries/equipment.queries";

export function EquipmentEditFormProvider(props: {
  children: React.ReactNode;
}) {
  const params = useParams<{ equipmentId: string }>();
  const equipmentQuery = useGetEquipmentByIdQuery(params.equipmentId);
  const queryClient = useQueryClient();
  const { children } = props;

  const defaultValues = transformToEquipmentFormShape({
    equipmentConfig: equipmentQuery.data!.profile,
    equipmentId: equipmentQuery.data!.id,
    deviceId: equipmentQuery.data!.pulseId,
  });

  const form = useForm<
    EquipmentProfileInputFormShape,
    { includesFurnace: boolean },
    EquipmentProfileOutputFormShape
  >({
    resolver: zodResolver(equipmentFormSchema),
    defaultValues,
    context: {
      includesFurnace: !!defaultValues.equipmentInfo.System?.includes,
    },
  });
  const { onSubmit } = useEquipmentProfile();

  const handleSubmit = form.handleSubmit(async (values) => {
    const formValues = await onSubmit(values);

    queryClient.invalidateQueries({
      queryKey: equipmentKeys.list,
    });

    form.reset(formValues);

    queryClient.invalidateQueries({
      predicate: (query) => query.queryKey.includes("equipment"),
    });
  });

  const areThereDirtyFields =
    Object.keys(form.formState.dirtyFields).length > 0;

  const includesFurnace = form.watch("equipmentInfo.System.includes");

  //with this way these fields are not registered when the includesFurnace is false
  //In some cases these fields are registered and the form is not valid
  useEffect(() => {
    if (!includesFurnace) {
      form.unregister("equipmentInfo.Furnace.NominalVoltage");
      form.unregister("equipmentInfo.Furnace.Phase");
      form.unregister("equipmentInfo.Furnace.ratedOutput");
      form.unregister("equipmentInfo.Furnace.tempRise");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [includesFurnace]);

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
          onClick={handleSubmit}
        >
          Save
        </Button>
      </ClientOnlyPortal>
      {children}
    </FormProvider>
  );
}
