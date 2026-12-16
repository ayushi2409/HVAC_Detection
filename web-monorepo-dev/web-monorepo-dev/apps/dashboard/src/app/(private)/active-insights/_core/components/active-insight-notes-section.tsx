"use client";

import { TextButton } from "@nclarity/ui";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { DateTime } from "luxon";
import { Fragment, useState, type ReactNode } from "react";

import { getAiFaultNotesQueryDefinition } from "../queries";
import { ActiveInsightAddNoteModal } from "./active-insight-add-note-modal";

function formatNoteTimestamp(iso: string): string {
  const dt = DateTime.fromISO(iso);

  return dt.isValid ? dt.toFormat("LLL d, yyyy · h:mm a") : iso;
}

export function ActiveInsightAddNoteButton(props: { faultId: number }) {
  const { faultId } = props;
  const [modalOpen, setModalOpen] = useState(false);
  const queryClient = useQueryClient();
  const queryDef = getAiFaultNotesQueryDefinition(faultId);

  return (
    <Fragment>
      <TextButton
        type="button"
        variant="outlined"
        size="small"
        onClick={() => setModalOpen(true)}
      >
        + Add Note
      </TextButton>

      <ActiveInsightAddNoteModal
        faultId={faultId}
        open={modalOpen}
        onOpenChange={setModalOpen}
        onSuccess={() => {
          void queryClient.invalidateQueries({ queryKey: queryDef.queryKey });
        }}
      />
    </Fragment>
  );
}

export function ActiveInsightNotesSection(props: { faultId: number }) {
  const { faultId } = props;
  const queryDef = getAiFaultNotesQueryDefinition(faultId);
  const notesQuery = useQuery({
    queryKey: queryDef.queryKey,
    queryFn: queryDef.queryFn,
  });
  const { data: notes = [], isLoading } = notesQuery;

  let notesPanel: ReactNode;

  if (isLoading) {
    notesPanel = <p className="m-0 text-sm text-black/45">Loading notes…</p>;
  } else if (notes.length === 0) {
    notesPanel = (
      <p className="m-0 text-sm text-black/50">
        No notes yet. Notes and history will appear here when available.
      </p>
    );
  } else {
    notesPanel = (
      <div className="border-brand-500/20 bg-brand-500/[0.04] max-h-64 overflow-auto rounded-lg border border-solid">
        {notes.map((row) => (
          <div
            key={row.id}
            className="border-brand-500/20 flex flex-col gap-0.5 border-0 border-b border-solid px-3 py-2 last:border-b-0"
          >
            <p className="m-0 whitespace-pre-wrap text-sm leading-relaxed text-black">
              {row.note}
            </p>
            <div className="flex justify-end text-right">
              <span className="text-[11px] leading-snug text-black/40">
                {row.user_name}
                <span className="text-black/35">
                  {" · "}
                  {formatNoteTimestamp(row.created_at)}
                </span>
              </span>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return notesPanel;
}
