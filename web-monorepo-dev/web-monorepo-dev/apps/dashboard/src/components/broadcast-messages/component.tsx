"use server";

import { Fragment } from "react";

import { MessagePreview } from "@/components/MessagePreview";
import { SsrBroadcastMessagesService } from "@/core/services/broadcastMessages.ssr";

export default async function BroadcastMessages(
  props: React.PropsWithChildren<unknown>,
) {
  const { children } = props;
  const messages = await SsrBroadcastMessagesService.getActiveMessages();

  return (
    <Fragment>
      <MessagePreview message={messages.data ?? []} />
      <div
        style={
          {
            "--message-count": messages.data?.length ?? 0,
          } as React.CSSProperties
        }
      >
        {children}
      </div>
    </Fragment>
  );
}
