import { useDeleteUserHook } from "@/app/(private)/account/_core/hooks/useDeleteUsers";
import DeleteModal from "@/components/DeleteModal/DeleteModal.component";
import { GetAllUsersResponseData } from "@/core/services/users.service";

type DeleteUserProps = {
  onCancel: () => void;
  onSuccess: () => void;
  values: GetAllUsersResponseData;
};

export function DeleteUser(props: DeleteUserProps) {
  const { values, onSuccess, onCancel: onCancelProp } = props;
  const deleteUserMutation = useDeleteUserHook({
    onSuccess,
  });

  const onCancel = () => {
    onCancelProp();
    deleteUserMutation.setShowConfirm(false);
  };

  return (
    <DeleteModal
      title="Delete User"
      message="Are you sure you want to delete this User?"
      okLabel="Yes"
      cancelLabel="No"
      proceed={() => deleteUserMutation.mutate(values.id)}
      cancel={onCancel}
      dismiss={onCancel}
      show={deleteUserMutation.showConfirm}
    />
  );
}
