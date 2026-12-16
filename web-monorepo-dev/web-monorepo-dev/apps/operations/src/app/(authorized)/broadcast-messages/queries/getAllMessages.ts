import { BroadcastMessage } from "@nclarityai/contracts";
import { UseQueryOptions, useQuery } from "@tanstack/react-query";

import BroadcastMessagesService from "../_core/services/client";

export const broadcastMessagesQueryKeys = {
  listAll: () => ["broadcast-messages", "list"],
  detail: (id: string) => ["broadcast-messages", "detail", id],
};

export default function useGetAllBroadcastMessagesQuery(
  channel: string,
  options?: UseQueryOptions<BroadcastMessage[]>,
) {
  const broadcastMessagesQuery = useQuery({
    queryKey: broadcastMessagesQueryKeys.listAll(),
    queryFn: () => BroadcastMessagesService.getAllMessages(channel),
    refetchOnMount: true,
    ...options,
  });

  return broadcastMessagesQuery;
}
