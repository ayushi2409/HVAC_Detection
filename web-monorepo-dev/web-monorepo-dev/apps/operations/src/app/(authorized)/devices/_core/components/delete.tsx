"use client";

import {
  unmarkDeviceToDelete,
  useDeleteDeviceStore,
} from "@/app/(authorized)/devices/_core/store/pulsesDelete";
import DeleteModal from "@/components/modal/DeleteModal/DeleteModal.component";
import useDeletePulse from "../hooks/useDeletePulse";

export function DeleteDevice() {
  const store = useDeleteDeviceStore();
  const { deleteDeviceMutation } = useDeletePulse();

  const onCancel = () => {
    unmarkDeviceToDelete();
  };

  if (!store.shouldDelete) {
    return null;
  }

  return (
    <DeleteModal
      title="Delete pulse"
      message="Are you sure you want to delete this Pulse? This Pulse, it’s data and the associated equipment configuration will be deleted."
      okLabel="Yes"
      cancelLabel="No"
      cancel={onCancel}
      dismiss={onCancel}
      show={store.shouldDelete}
      proceed={() => {
        deleteDeviceMutation.mutate(store.row.id ?? "");
      }}
    />
  );
}
