"use client";

import {
  LabeledSectionNext,
  SelectField,
  SelectItem,
  toast,
} from "@nclarity/ui";
import { useMutation } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { Fragment, useEffect, useRef, useState } from "react";

import { useGetAllDeviceQuery } from "@/app/(private)/devices/_core/queries";
import type { DeviceResponseData } from "@/app/(private)/devices/_core/service";
import EquipmentService, {
  GetEquipmentResponseData,
} from "@/app/(private)/equipment/_core/service.client";
import { useGetEquipmentByIdQuery } from "@/core/queries/equipment.queries";
import { ChangeDeviceWarning } from "./changeDeviceWarning";

export function ChangeDeviceSelector(props: {
  equipment: GetEquipmentResponseData;
  devices: DeviceResponseData[];
}) {
  const { equipment: initialEquipment, devices: initialDevices } = props;
  const [showConfirm, setShowConfirm] = useState<string | undefined>();
  const [selectedDeviceId, setSelectedDeviceId] = useState<
    string | undefined
  >();

  useEffect(() => {
    setSelectedDeviceId(undefined);
  }, [initialEquipment.device?.id]);

  const { equipmentId } = useParams<{ equipmentId: string }>();
  const devices = useGetAllDeviceQuery("Unassigned", {
    initialData: initialDevices,
  });
  const equipmentQuery = useGetEquipmentByIdQuery(equipmentId, {
    initialData: initialEquipment,
  });
  const equipment = equipmentQuery.data ?? initialEquipment;
  const toastId = useRef<string | number>("");

  const mutationDevice = useMutation({
    mutationFn: ({
      deviceId,
      equipmentId,
    }: {
      deviceId: string;
      equipmentId: string;
    }) => EquipmentService.updateEquipment({ deviceId, id: equipmentId }),
    onSuccess: () => {
      toast.success("Device changed successfully", {
        id: toastId.current,
      });
    },
    onMutate: () => {
      toastId.current = toast.loading("Changing device");
    },
    onError: () => {
      toast.error("Unable to change device, please try again", {
        id: toastId.current,
      });
    },
  });

  return (
    <Fragment>
      <LabeledSectionNext label="Device ID">
        <SelectField
          name="device-select"
          className="max-h-9 min-w-[140px]"
          placeholder="Select device"
          value={selectedDeviceId ?? equipment.device?.id}
          onValueChange={(value) => {
            setSelectedDeviceId(value);
            setShowConfirm(value);
          }}
        >
          {equipment.device?.id &&
          !devices.data?.some((d) => d.id === equipment.device?.id) ? (
            <SelectItem value={equipment.device?.id}>
              {equipment.device?.deviceId}
            </SelectItem>
          ) : null}
          {devices.data?.map((device) => (
            <SelectItem key={device.id} value={device.id}>
              {device.deviceId}
            </SelectItem>
          ))}
        </SelectField>
      </LabeledSectionNext>
      <ChangeDeviceWarning
        open={!!showConfirm}
        setOpen={(open) => {
          if (!open) {
            setShowConfirm(undefined);
            setSelectedDeviceId(undefined);
          }
        }}
        onConfirm={() => {
          mutationDevice.mutate({
            deviceId: selectedDeviceId as string,
            equipmentId,
          });
        }}
      />
    </Fragment>
  );
}
