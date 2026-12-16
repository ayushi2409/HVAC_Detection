"use client";

import { BroadcastMessage } from "@nclarityai/contracts";
import { Fragment } from "react";

import useGetAllBroadcastMessagesQuery from "../../queries/getAllMessages";
import { BroadcastMessageListItem } from "./BroadcastMessageListItem";
import { MessagePreview } from "./messagePreview";

export function BroadcastMessagesList({
  messages,
}: {
  messages: BroadcastMessage[];
}) {
  const messagesQuery = useGetAllBroadcastMessagesQuery("All", {
    initialData: messages,
  });

  return (
    <Fragment>
      <MessagePreview />
      <ul className="list-none divide-x-0 divide-y-2 divide-solid divide-gray-100 rounded-md border border-solid border-gray-100 bg-white p-0 shadow-md">
        {messagesQuery.data?.map((msg) => (
          <BroadcastMessageListItem key={msg.id} msg={msg} />
        ))}
      </ul>
    </Fragment>
  );
}
