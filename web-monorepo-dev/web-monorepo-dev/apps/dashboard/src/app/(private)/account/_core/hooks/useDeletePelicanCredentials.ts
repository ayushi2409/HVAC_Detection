import { useMutation } from "@tanstack/react-query";

import { IntegrationsService } from "../services";

export function useDeletePelicanCredentials() {
  const mutation = useMutation({
    mutationKey: ["delete-pelican-credentials"],
    mutationFn: IntegrationsService.deletePelicanIntegration,
  });

  return mutation;
}
