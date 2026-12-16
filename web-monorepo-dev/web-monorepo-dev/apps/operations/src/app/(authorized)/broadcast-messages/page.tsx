"use server";

import { Button } from "@nclarity/ui";
import Link from "next/link";
import { Fragment } from "react";

import { BroadcastMessagesList } from "./_core/components/list";
import SsrBroadcastMessagesService from "./_core/services/server";

export default async function BroadcastMessagesPage() {
  const messages = await SsrBroadcastMessagesService.getAllMessages("All");

  return (
    <Fragment>
      <div className="flex items-start justify-between">
        <div>
          <h1 className="m-0 text-5xl font-bold text-black/80">
            Broadcast Messages
          </h1>
          <p>
            Add, remove, and manage broadcast messages. Messages are
            informational banners displayed to users.
          </p>
        </div>
        <Button
          className="max-h-11 no-underline"
          // @ts-expect-error - fix types for button
          as={Link}
          href="/broadcast-messages/add"
        >
          Add
        </Button>
      </div>
      <BroadcastMessagesList messages={messages} />
    </Fragment>
  );
}
