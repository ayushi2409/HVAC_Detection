import { CompositeRule } from "@nclarityai/contracts";

import DeleteModal from "@/components/DeleteModal/DeleteModal.component";
import { useDeleteInsight } from "../hooks/useDeleteInsight";

type DeleteInsightProps = {
  onCancel: () => void;
  onSuccess: () => void;
  values: CompositeRule;
};

export function DeleteInsight(props: DeleteInsightProps) {
  const { values, onSuccess, onCancel: onCancelProp } = props;
  const { deleteInsightMutation, setShowConfirm, showConfirm } =
    useDeleteInsight({
      onSuccess,
    });

  const onCancel = () => {
    onCancelProp();
    setShowConfirm(false);
  };

  return (
    <DeleteModal
      title="Delete Insight"
      message="Are you sure you want to delete this Insight?"
      okLabel="Yes"
      cancelLabel="No"
      proceed={() => deleteInsightMutation.mutate(values.id)}
      cancel={onCancel}
      dismiss={onCancel}
      show={showConfirm}
    />
  );
}
