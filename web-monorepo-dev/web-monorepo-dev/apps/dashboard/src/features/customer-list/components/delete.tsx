import DeleteModal from "../../../components/DeleteModal/DeleteModal.component";
import { CustomerWithBuildings } from "../../../core/services/customers.service";
import { useDeleteCustomer } from "../hooks/useDeleteCustomer";

type DeleteUserProps = {
  onCancel: () => void;
  onSuccess: () => void;
  values: CustomerWithBuildings;
};

export function DeleteCustomer(props: DeleteUserProps) {
  const { values, onSuccess, onCancel: onCancelProp } = props;
  const { setShowConfirm, deleteCustomer, showConfirm } = useDeleteCustomer({
    onSuccess,
  });

  const onCancel = () => {
    onCancelProp();
    setShowConfirm(false);
  };

  return (
    <DeleteModal
      title="Delete Customer"
      message="Are you sure you want to delete this Customer?"
      okLabel="Yes"
      cancelLabel="No"
      proceed={() => deleteCustomer(values.id)}
      cancel={onCancel}
      dismiss={onCancel}
      show={showConfirm}
    />
  );
}
