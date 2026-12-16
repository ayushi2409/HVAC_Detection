import { ConfirmModal } from "@nclarity/ui";

import { useSnapshotExport } from "../hooks/useSnapshotExport";

type DeleteSnapshotProps = {
  id: string;
  onCancelProp: () => void;
};

export function DeleteSnapShot({ id, onCancelProp }: DeleteSnapshotProps) {
  const { removeMutation } = useSnapshotExport(onCancelProp, id);

  return (
    <ConfirmModal
      title="Remove snapshot"
      open={Boolean(id)}
      onConfirm={() => {
        removeMutation.mutate();
      }}
      onOpenChange={(open) => {
        if (!open) {
          onCancelProp();
        }
      }}
    >
      <p className="m-0">
        Are you sure you want to remove this snapshot from the list?
      </p>
      <p className="m-0">This action cannot be undone.</p>
    </ConfirmModal>
  );
}
