import { ConfirmModal } from "@nclarity/ui";

import { useSnapshotExport } from "../hooks/useSnapshotExport";

function DeleteAllSnapshots({
  isOpen,
  onCancelProp,
}: {
  isOpen: boolean;
  onCancelProp: () => void;
}) {
  const { removeAllMutation } = useSnapshotExport(onCancelProp);

  return (
    <ConfirmModal
      title="Remove All Snapshots"
      open={Boolean(isOpen)}
      onConfirm={() => removeAllMutation.mutate()}
      onOpenChange={(open) => !open && onCancelProp()}
    >
      <p className="m-0">
        Are you sure you want to remove all snapshots from the export list?
      </p>
      <p className="m-0">This action cannot be undone.</p>
    </ConfirmModal>
  );
}

export default DeleteAllSnapshots;
