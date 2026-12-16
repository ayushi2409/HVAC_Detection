import { ConfirmModal } from "@nclarity/ui";

import { useResolveAlertsMutation } from "@/app/(private)/insights/_core/hooks/useResolveAlerts";

type ResolveInsightProps = {
  onCancel: () => void;
  onSuccess: () => void;
  ruleId?: string;
};

export function ResolveInsightAlerts(props: ResolveInsightProps) {
  const { ruleId, onSuccess, onCancel: onCancelProp } = props;
  const mutation = useResolveAlertsMutation();

  if (!ruleId) {
    return null;
  }

  return (
    <ConfirmModal
      title="Resolve all alerts"
      open={Boolean(ruleId)}
      onConfirm={() => {
        mutation.mutate(ruleId);
        onSuccess();
      }}
      onOpenChange={(open) => {
        if (!open) {
          onCancelProp();
        }
      }}
    >
      <p className="m-0">
        Are you sure you want to resolve all alerts for this Insight?
      </p>
      <p className="m-0">This action cannot be undone.</p>
    </ConfirmModal>
  );
}
