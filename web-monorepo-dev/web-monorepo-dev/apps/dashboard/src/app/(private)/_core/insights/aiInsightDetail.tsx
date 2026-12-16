"use client";

import {
  deviceAiFaultsQueryKeys,
  useGetUnresolvedAiFaultsQuery,
  type UnresolvedAiFault,
} from "@nclarity/shared";
import {
  Button,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  TextButton,
} from "@nclarity/ui";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@nclarity/ui/dropdown/components";
import { cn } from "@nclarity/ui/utils";
import { ChevronDownIcon, SparklesIcon } from "@heroicons/react/24/outline";
import { useQueryClient } from "@tanstack/react-query";
import { DateTime } from "luxon";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useState, type ReactNode } from "react";

import { FaultListItems } from "@/app/(private)/active-insights/_core/components/active-insight-detail";
import { ActiveInsightKeyTelemetryList } from "@/app/(private)/active-insights/_core/components/active-insight-key-telemetry-list";
import { MarkReviewedConfirmModal } from "@/app/(private)/active-insights/_core/components/mark-reviewed-confirm-modal";
import { ResolveInsightModal } from "@/app/(private)/active-insights/_core/components/resolve-insight-modal";
import { SendEmailModal } from "@/app/(private)/active-insights/_core/components/send-email-modal";
import { useActiveInsightMutations } from "@/app/(private)/active-insights/_core/hooks/useActiveInsightMutations";
import { getSeverityValueClasses } from "@/app/(private)/active-insights/_core/insights-helpers";
import { toInsightSeverity } from "@/app/(private)/active-insights/_core/mapAiFaultToListItem";
import { useFeatureFlag } from "@/core/hooks/useFeatureFlag";

export function AiInsightDetail() {
  const searchParams = useSearchParams();
  const view = searchParams.get("view");
  const isActiveInsightsEnabled = useFeatureFlag(
    "active_insights_enablement",
    false,
  );

  if (!isActiveInsightsEnabled || view !== "aiInsightModal") {
    return null;
  }

  return <AiInsightDetailModal />;
}

function AiInsightDetailModal() {
  const searchParams = useSearchParams();
  const equipmentId = searchParams.get("equipmentId") ?? "";
  const aiFaultId = Number(searchParams.get("aiFaultId"));

  const aiFaultsQuery = useGetUnresolvedAiFaultsQuery(equipmentId);
  const fault = aiFaultsQuery.data?.find((item) => item.id === aiFaultId);

  if (!fault) {
    return null;
  }

  return <AiInsightDetailContent fault={fault} equipmentId={equipmentId} />;
}

function AiInsightDetailContent(props: {
  fault: UnresolvedAiFault;
  equipmentId: string;
}) {
  const { fault, equipmentId } = props;
  const router = useRouter();
  const queryClient = useQueryClient();

  const [isResolveOpen, setIsResolveOpen] = useState(false);
  const [isMarkReviewedOpen, setIsMarkReviewedOpen] = useState(false);
  const [isSendEmailOpen, setIsSendEmailOpen] = useState(false);
  const [dialogElement, setDialogElement] = useState<HTMLDivElement | null>(
    null,
  );

  const { confirmMarkReviewed, confirmResolve } = useActiveInsightMutations(
    fault.id,
    fault.device_id,
  );

  const detectedAt = DateTime.fromISO(fault.ts_time).toRelative()!;

  /** Badges read a different cache than the mutations invalidate. */
  const afterConfirm = (ok: boolean, close = false) => {
    if (ok) {
      queryClient.invalidateQueries({
        queryKey: deviceAiFaultsQueryKeys.list(equipmentId),
      });

      if (close) {
        router.back();
      }
    }

    return ok;
  };

  const handleMarkReviewed = () =>
    confirmMarkReviewed().then((ok) => afterConfirm(ok));

  const handleResolve = (input: Parameters<typeof confirmResolve>[0]) =>
    confirmResolve(input).then((ok) => afterConfirm(ok, true));

  return (
    <React.Fragment>
      <Dialog modal open onOpenChange={() => router.back()}>
        <DialogContent
          ref={setDialogElement}
          className="flex max-h-[85vh] w-full max-w-xl flex-col overflow-y-hidden p-0"
        >
          <DialogHeader className="shrink-0 rounded-t-md border-0 border-b border-solid border-neutral-200 bg-white px-5 py-3">
            <DialogTitle className="m-0 text-base font-semibold text-black/90">
              Insight Details
            </DialogTitle>
          </DialogHeader>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4 [scrollbar-width:thin] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-neutral-300/90 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar]:w-1.5">
            <AiInsightHeadline fault={fault} detectedAt={detectedAt} />
            <AiInsightSummary fault={fault} />
          </div>

          <AiInsightActions
            isReviewed={fault.is_reviewed}
            dialogElement={dialogElement}
            onSendEmail={() => setIsSendEmailOpen(true)}
            onResolve={() => setIsResolveOpen(true)}
            onMarkReviewed={() => setIsMarkReviewedOpen(true)}
          />
        </DialogContent>
      </Dialog>

      <MarkReviewedConfirmModal
        open={isMarkReviewedOpen}
        onOpenChange={setIsMarkReviewedOpen}
        onConfirm={handleMarkReviewed}
      />
      <ResolveInsightModal
        open={isResolveOpen}
        instructions={fault.instructions}
        onOpenChange={setIsResolveOpen}
        onSubmit={handleResolve}
      />
      <SendEmailModal
        open={isSendEmailOpen}
        faultId={fault.id}
        detectedAt={detectedAt}
        onOpenChange={setIsSendEmailOpen}
      />
    </React.Fragment>
  );
}

function AiInsightHeadline(props: {
  fault: UnresolvedAiFault;
  detectedAt: string;
}) {
  const { fault, detectedAt } = props;
  const unitTag = fault.unit_tag;
  const severity = toInsightSeverity(fault.display_severity);

  return (
    <div className="mb-4">
      <h2 className="m-0 text-base font-semibold leading-snug text-black/90">
        {fault.category}
      </h2>

      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
        {severity ? (
          <span
            className={cn(
              "rounded border border-solid px-2 py-0.5 font-medium",
              getSeverityValueClasses(severity),
            )}
          >
            {severity}
          </span>
        ) : null}
        <span className="text-black/55">{detectedAt}</span>
        {unitTag ? (
          <span className="border-brand-500/20 bg-brand-500/5 text-brand rounded border border-solid px-2 py-0.5 font-medium">
            {unitTag}
          </span>
        ) : null}
      </div>
    </div>
  );
}

function AiInsightSummary(props: { fault: UnresolvedAiFault }) {
  const { fault } = props;
  const symptom = fault.symptom;
  const possibleCauses = fault.possible_causes;
  const recommendedChecks = fault.recommended_checks;
  const telemetryEntries = Object.entries(fault.key_telemetry ?? {});

  return (
    <div className="min-w-0 space-y-2.5">
      {symptom ? (
        <p className="m-0 whitespace-pre-wrap text-sm leading-relaxed text-black/70">
          {symptom}
        </p>
      ) : null}

      {possibleCauses.length > 0 ? (
        <AiInsightSection title="Possible causes">
          <FaultListItems items={possibleCauses} />
        </AiInsightSection>
      ) : null}

      {recommendedChecks.length > 0 ? (
        <AiInsightSection title="Recommended checks">
          <FaultListItems items={recommendedChecks} />
        </AiInsightSection>
      ) : null}

      <AiInsightSection defaultOpen title="Key telemetry">
        {telemetryEntries.length === 0 ? (
          <p className="m-0 text-black/45">
            No telemetry data available for this insight.
          </p>
        ) : (
          <div className="border-brand-500/20 bg-brand-500/[0.04] max-h-56 overflow-y-auto overscroll-contain rounded-lg border border-solid px-3 py-2 [scrollbar-width:thin] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-neutral-300/90 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar]:w-1.5">
            <ActiveInsightKeyTelemetryList
              deviceId={fault.device_id}
              entries={telemetryEntries}
            />
          </div>
        )}
      </AiInsightSection>
    </div>
  );
}

/** Collapsible AI card: sparkle + brand-tinted header, body reveals on click. */
function AiInsightSection(props: {
  title: string;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const { title, defaultOpen = false, children } = props;
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border-brand-500/20 bg-brand-500/[0.04] overflow-hidden rounded-lg border border-solid">
      <button
        type="button"
        aria-expanded={isOpen}
        className="flex w-full cursor-pointer items-center gap-2 border-0 bg-transparent px-3.5 py-2.5 text-left"
        onClick={() => setIsOpen((open) => !open)}
      >
        <SparklesIcon aria-hidden className="text-brand-300 h-4 w-4 shrink-0" />
        <span className="text-brand-700 min-w-0 flex-1 text-sm font-semibold">
          {title}
        </span>
        <ChevronDownIcon
          aria-hidden
          className={cn(
            "text-brand-500/70 h-4 w-4 shrink-0 transition-transform",
            isOpen && "rotate-180",
          )}
        />
      </button>
      {isOpen ? (
        <div className="border-brand-500/20 border-0 border-t border-solid px-3.5 py-3 text-sm leading-relaxed text-black/75">
          {children}
        </div>
      ) : null}
    </div>
  );
}

function AiInsightActions(props: {
  isReviewed: boolean;
  dialogElement: HTMLElement | null;
  onSendEmail: () => void;
  onResolve: () => void;
  onMarkReviewed: () => void;
}) {
  const { isReviewed, dialogElement, onSendEmail, onResolve, onMarkReviewed } =
    props;
  const isJobsTasksEnabled = useFeatureFlag("jobs_tasks_enablement", false);

  return (
    <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-0 border-t border-solid border-neutral-200 bg-white px-5 py-3">
      <TextButton
        type="button"
        variant="secondary"
        size="small"
        className="bg-transparent px-3 text-black/80"
        onClick={onSendEmail}
      >
        Send Email
      </TextButton>
      {isJobsTasksEnabled ? (
        /* TODO: wire create-task API */
        <Button
          type="button"
          variant="outlined"
          size="small"
          className="min-w-[110px] px-4 py-2"
        >
          Create Task
        </Button>
      ) : null}
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <MarkAsButton />
        </DropdownMenuTrigger>
        {/* Portal inside the dialog, else its focus trap closes the menu instantly. */}
        <DropdownMenuContent
          align="end"
          container={dialogElement}
          className="min-w-[10rem] gap-0 p-1"
          onCloseAutoFocus={(event) => event.preventDefault()}
        >
          <DropdownMenuItem className="!py-2 !text-sm" onSelect={onResolve}>
            Resolve
          </DropdownMenuItem>
          {!isReviewed ? (
            <DropdownMenuItem
              className="!py-2 !text-sm"
              onSelect={onMarkReviewed}
            >
              Reviewed
            </DropdownMenuItem>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

/** Split out so `DropdownMenuTrigger asChild` still forwards its props and ref. */
const MarkAsButton = React.forwardRef<HTMLButtonElement>(function MarkAsButton(
  props,
  ref,
) {
  return (
    <Button
      {...props}
      ref={ref}
      type="button"
      variant="filled"
      size="small"
      className="min-w-[110px] px-4 py-2"
      aria-label="Mark insight as"
    >
      Mark as
      <ChevronDownIcon className="h-4 w-4" />
    </Button>
  );
});
