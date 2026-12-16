"use client";

import { ConfirmModal, IconButton } from "@nclarity/ui";
import { PencilIcon, TrashIcon } from "@heroicons/react/24/solid";
import { BroadcastMessage } from "@nclarityai/contracts";
import { DateTime } from "luxon";
import { useRouter } from "next/navigation";
import { Fragment, useState } from "react";

import { useDeleteMessage } from "../hooks/useDeleteMessage";
import { useShowMessagePreviewStore } from "../store";
import { SeverityIcon } from "./SeverityIcon";

function getSeverityClass(severity: string) {
  if (severity === "Urgent") {
    return "text-xs font-medium rounded px-2 py-0.5 bg-red-100 text-red-800";
  }
  if (severity === "Warning") {
    return "text-xs font-medium rounded px-2 py-0.5 bg-yellow-100 text-yellow-800";
  }

  return "text-xs font-medium rounded px-2 py-0.5 bg-blue-100 text-blue-800";
}

export function BroadcastMessageListItem({ msg }: { msg: BroadcastMessage }) {
  const deleteMutation = useDeleteMessage();
  const router = useRouter();
  const [openModal, setOpenModal] = useState(false);

  return (
    <Fragment>
      <ConfirmModal
        title="Delete broadcast message"
        open={openModal}
        onOpenChange={setOpenModal}
        onConfirm={() => {
          deleteMutation.mutate(msg.id);
          setOpenModal(false);
        }}
      >
        <p className="text-sm">
          Are you sure you want to delete this broadcast message? This action
          cannot be undone.
        </p>
      </ConfirmModal>
      <li
        key={msg.id}
        // eslint-disable-next-line jsx-a11y/no-noninteractive-element-to-interactive-role
        role="button"
        tabIndex={0}
        className="group relative flex cursor-pointer flex-col gap-y-1 rounded-md px-3 py-4 hover:bg-gray-50"
        onClick={() =>
          useShowMessagePreviewStore.setState({
            shouldShow: true,
            message: {
              ...msg,
              scheduleStartAt: DateTime.fromJSDate(msg.scheduleStartAt).toISO(),
              scheduleEndAt: DateTime.fromJSDate(msg.scheduleEndAt).toISO(),
            },
          })
        }
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            useShowMessagePreviewStore.setState({
              shouldShow: true,
              message: {
                ...msg,
                scheduleStartAt: DateTime.fromJSDate(
                  msg.scheduleStartAt,
                ).toISO(),
                scheduleEndAt: DateTime.fromJSDate(msg.scheduleEndAt).toISO(),
              },
            });
          }
        }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-x-3">
            <SeverityIcon severity={msg.severity} />
            <span className="text-base font-semibold text-gray-900">
              {msg.title}
            </span>
            <span className={getSeverityClass(msg.severity)}>
              {msg.severity}
            </span>
          </div>
          <div className="flex gap-x-2 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
            <IconButton
              variant="outlined"
              className="bg-white"
              onClick={(e) => {
                e.stopPropagation();
                setOpenModal(true);
              }}
            >
              <TrashIcon className="h-4 w-4 text-red-500" />
            </IconButton>
            <IconButton
              variant="outlined"
              className="bg-white"
              onClick={(e) => {
                e.stopPropagation();
                router.push(`/broadcast-messages/${msg.id}`);
              }}
            >
              <PencilIcon className="h-4 w-4 text-blue-500" />
            </IconButton>
          </div>
        </div>
        <div className="text-sm text-gray-700">{msg.message}</div>
        <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-gray-500">
          {msg.scheduleStartAt ? (
            <span>Start: {new Date(msg.scheduleStartAt).toLocaleString()}</span>
          ) : null}
          {msg.scheduleEndAt ? (
            <span>End: {new Date(msg.scheduleEndAt).toLocaleString()}</span>
          ) : null}
          <span>Channel: {msg.channel}</span>
        </div>
      </li>
    </Fragment>
  );
}
