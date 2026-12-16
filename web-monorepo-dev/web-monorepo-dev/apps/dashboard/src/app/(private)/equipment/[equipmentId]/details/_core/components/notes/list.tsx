"use client";

import {
  Appear,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  IconButton,
  TextButton,
} from "@nclarity/ui";
import {
  ChatBubbleOvalLeftEllipsisIcon,
  PlusCircleIcon,
} from "@heroicons/react/24/outline";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { NoteItem } from "@/app/(private)/equipment/[equipmentId]/details/_core/components/notes/note";
import { AddNoteModal } from "@/app/(private)/equipment/[equipmentId]/details/_core/components/notes/upsert";
import { useNotesModalStore } from "@/app/(private)/equipment/[equipmentId]/details/_core/store";
import { getEquipmentNotesQueryDefinition } from "@/app/(private)/equipment/_core/queryDefinitions";
import { EquipmentNoteResponse } from "@/app/(private)/equipment/_core/service.ssr";

export function EquipmentNotes(props: { equipmentId: string }) {
  const { equipmentId } = props;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const queryDefinition = getEquipmentNotesQueryDefinition(equipmentId);
  const notesQuery = useQuery<EquipmentNoteResponse[]>(queryDefinition);
  const notesLength = notesQuery.data?.length ?? 0;
  const firstNote =
    notesQuery.data?.find((note) => note.isPinned) ?? notesQuery.data?.[0];

  if (notesQuery.isLoading) {
    return (
      <NotesListSkeleton>
        <NotesListLoadingSkeleton />
      </NotesListSkeleton>
    );
  }

  if (notesLength === 0) {
    return (
      <NotesListSkeleton>
        <div className="grid w-full place-items-center">
          <ChatBubbleOvalLeftEllipsisIcon className="stroke-brand-500 h-8 w-8" />
          <p className="text-sm text-gray-700">
            No notes for this equipment yet
          </p>
        </div>
      </NotesListSkeleton>
    );
  }

  return (
    <NotesListSkeleton>
      {firstNote ? <NoteItem isPreview note={firstNote} /> : null}
      {notesLength > 1 ? (
        <div className="-m-4 mt-0">
          <TextButton
            className="w-full"
            variant="outlined"
            onClick={() => setIsModalOpen(true)}
          >
            {`View all ${notesLength} notes`}
          </TextButton>
          <NotesListModal
            notes={notesQuery.data!}
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(!isModalOpen)}
          />
        </div>
      ) : null}
    </NotesListSkeleton>
  );
}

export function NotesListSkeleton(props: { children: React.ReactNode }) {
  const { children } = props;
  const setModalOpen = useNotesModalStore((state) => state.setOpen);

  return (
    <div className="col-span-4 mb-8 mt-4 rounded-md border border-solid border-gray-100 bg-white p-4 shadow-md">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="m-0 text-xl font-semibold">Notes</h2>
        <div>
          <IconButton
            variant="outlined"
            onClick={() => {
              setModalOpen(true, undefined);
            }}
          >
            <PlusCircleIcon className="stroke-brand-500 h-8 w-8" />
          </IconButton>
        </div>
      </div>
      {children}
      <AddNoteModal />
    </div>
  );
}

export function NotesListLoadingSkeleton() {
  return (
    <div className="animate-pulse space-y-2">
      <div className="h-28 w-full rounded-md bg-gray-200" />
      <div className="h-12 w-full rounded-md bg-gray-200" />
    </div>
  );
}

function NotesListModal(props: {
  notes: EquipmentNoteResponse[];
  isOpen: boolean;
  onClose: () => void;
}) {
  const { notes, isOpen, onClose } = props;

  return (
    <Dialog modal open={isOpen} onOpenChange={onClose}>
      <Appear open={isOpen}>
        <DialogContent className="flex w-full flex-col">
          <DialogHeader className="flex justify-between">
            <DialogTitle className="m-0 text-xl">Equipment Notes</DialogTitle>
          </DialogHeader>
          <DialogDescription className="max-h-[600px] overflow-y-auto">
            <div className="divide-x-0 divide-y">
              {notes.map((note) => (
                <NoteItem key={note.id} note={note} />
              ))}
            </div>
          </DialogDescription>
        </DialogContent>
      </Appear>
    </Dialog>
  );
}
