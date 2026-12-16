import {
  unmarkBuildingToDelete,
  useDeleteBuildingStore,
} from "@/app/(private)/buildings/_core/store/actions";
import DeleteModal from "../../../components/DeleteModal/DeleteModal.component";
import { useDeleteBuilding } from "../hooks/useDeleteBuilding";

type DeleteUserProps = {
  onSuccess: () => void;
};

export function DeleteBuilding(props: DeleteUserProps) {
  const { onSuccess } = props;
  const { deleteBuilding } = useDeleteBuilding({
    onSuccess,
  });
  const store = useDeleteBuildingStore();

  const onCancel = () => {
    unmarkBuildingToDelete();
  };

  if (!store.shouldDelete) {
    return null;
  }

  return (
    <DeleteModal
      show
      title="Delete Building"
      message="Are you sure you want to delete this Building?"
      okLabel="Yes"
      cancelLabel="No"
      proceed={() => deleteBuilding(store.buildingId)}
      cancel={onCancel}
      dismiss={onCancel}
    />
  );
}
