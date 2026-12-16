"use server";

import { BroadcastMessageForm } from "../_core/components/form";
import SsrBroadcastMessagesService from "../_core/services/server";

interface EditBroadcastMessagePageProps {
  params: {
    messageId: string;
  };
}

export default async function EditBroadcastMessagePage({
  params,
}: EditBroadcastMessagePageProps) {
  const message = await SsrBroadcastMessagesService.getOneMessage(
    params.messageId,
  );

  return (
    <div className="flex flex-col justify-between">
      <h1 className="m-0 text-5xl font-bold text-black/80">
        Broadcast Messages
      </h1>
      <p>
        Edit a broadcast message. Messages are informational banners displayed
        to users.
      </p>
      <BroadcastMessageForm message={message} />
    </div>
  );
}
