import { IconButton, PinOffIcon, PinOnIcon, TextButton } from "@nclarity/ui";
import { PencilSquareIcon, TrashIcon } from "@heroicons/react/16/solid";
import { DateTime } from "luxon";
import { Fragment } from "react";

import { EquipmentNoteResponse } from "@/app/(private)/equipment/_core/service.ssr";
import { useBuildingTimezone } from "../../hooks/useBuildingTimezone";
import { useDeleteEquipmentNote } from "../../hooks/useDeleteNote";
import { usePinEquipmentNote } from "../../hooks/usePinNote";
import { useNotesModalStore } from "../../store";

export function NoteItem(props: {
  note: EquipmentNoteResponse;
  isPreview?: boolean;
}) {
  const { note, isPreview } = props;
  const author = note.updater ?? note.creator;
  const { buildingTimezone } = useBuildingTimezone();
  const setModalOpen = useNotesModalStore((state) => state.setOpen);
  const pinNoteMutation = usePinEquipmentNote({
    noteId: note.id,
  });
  const deleteNoteMutation = useDeleteEquipmentNote({
    noteId: note.id,
  });

  const updatedAt = DateTime.fromISO(note.updatedAt as unknown as string, {
    zone: "utc",
  })
    .setZone(buildingTimezone as string)
    .toLocaleString();

  return (
    <div className="border-x-0 border-b border-t-0 border-solid border-gray-100 py-4 last-of-type:border-b-0">
      <div className="flex items-center justify-between">
        <h4 className="m-0">{note.title}</h4>
        <div className="flex items-center space-x-1">
          <IconButton
            variant="outlined"
            onClick={() => pinNoteMutation.mutate(!note.isPinned)}
          >
            {note.isPinned ? (
              <PinOffIcon
                className="stroke-brand-500 h-3 w-4"
                strokeWidth={3}
              />
            ) : (
              <PinOnIcon className="stroke-brand-500 h-3 w-4" strokeWidth={3} />
            )}
          </IconButton>
          <IconButton
            variant="outlined"
            onClick={() => {
              setModalOpen(true, note);
            }}
          >
            <PencilSquareIcon className="text-brand-500 h-4 w-4" />
          </IconButton>
          <IconButton
            variant="outlined"
            onClick={() => deleteNoteMutation.mutate()}
          >
            <TrashIcon className="text-brand-500 h-4 w-4" />
          </IconButton>
        </div>
      </div>
      {isPreview ? (
        <p className="mb-4 mt-2 max-h-36 truncate">
          {note.content.replace(/<[^>]*>/g, " ")}
        </p>
      ) : (
        // eslint-disable-next-line react/no-danger
        <div dangerouslySetInnerHTML={{ __html: note.content }} />
      )}
      <div className="mt-4 flex items-center justify-between">
        <div className="flex space-x-2">
          {author ? (
            <Fragment>
              <p className="m-0 text-xs">{author.displayName}</p>
              <p className="m-0 text-xs">|</p>
            </Fragment>
          ) : null}
          <p className="m-0 text-xs">{updatedAt}</p>
        </div>
        {isPreview ? (
          <div>
            <TextButton
              size="small"
              variant="outlined"
              onClick={() => setModalOpen(true, note)}
            >
              View More
            </TextButton>
          </div>
        ) : null}
      </div>
    </div>
  );
}
