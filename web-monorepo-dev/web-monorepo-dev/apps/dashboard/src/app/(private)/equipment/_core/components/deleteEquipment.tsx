import {
  unmarkEquipmentToDelete,
  useEquipmentDeletionStore,
} from "@/app/(private)/equipment/_core/store/deleteEquipment";
import DeleteModal from "@/components/DeleteModal/DeleteModal.component";
import useDeleteEquipment from "../hooks/useDeleteEquipment";

export function DeleteEquipmentFeature() {
  const store = useEquipmentDeletionStore();
  const deleteEquipmentMutation = useDeleteEquipment();

  if (!store.shouldDelete) {
    return null;
  }

  return (
    <DeleteModal
      title="Delete Equipment"
      message={`Are you sure? Deleting this piece of equipment will clear all associated customer, building and equipment configurations and trends. This Pulse ${store.row.pulseId} will revert back to factory settings until it's reconfigured on a new unit.`}
      okLabel="Yes"
      cancelLabel="No"
      proceed={() => deleteEquipmentMutation.mutate(store.row.equipmentId)}
      cancel={unmarkEquipmentToDelete}
      dismiss={unmarkEquipmentToDelete}
      show={store.shouldDelete}
    />
  );
}
