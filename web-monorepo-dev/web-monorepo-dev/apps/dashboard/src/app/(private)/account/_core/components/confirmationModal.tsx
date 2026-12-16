"use client";

import {
  Appear,
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  toast,
} from "@nclarity/ui";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useRef } from "react";

import useAuthenticationContext from "@/core/contexts/Authentication/useAuthenticationContext";
import { useDeletePelicanCredentials } from "../hooks/useDeletePelicanCredentials";
import { integrationsKeys } from "../integrationsKeys";
import { IntegrationsService } from "../services";

export function ConfirmationModal({
  open,
  onOpenChange,
  pelicanSiteId,
  onConfirm,
  title = "Confirmation",
  description = "Are you sure you want to disconnect this Pelican account?",
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pelicanSiteId?: string;
  onConfirm?: () => Promise<void>;
  title?: string;
  description?: string;
}) {
  const { user } = useAuthenticationContext();
  const pelicanSitesQuery = useQuery({
    queryKey: integrationsKeys.pelicanSites(
      String(user?.data?.accountId ?? ""),
    ),
    queryFn: () => IntegrationsService.getAllPelicanSitesForCurrentCorporate(),
  });

  const deletePelicanCredentialsMutation = useDeletePelicanCredentials();
  const toastId = useRef<string | number>("");
  const queryClient = useQueryClient();
  const router = useRouter();

  const handleConfirm = async () => {
    if (onConfirm) {
      await onConfirm();
      onOpenChange(false);

      return;
    }

    if (pelicanSiteId) {
      deletePelicanCredentialsMutation.mutate(pelicanSiteId, {
        onSuccess: () => {
          toast.success("Pelican account disconnected", {
            id: toastId.current,
          });

          if (pelicanSitesQuery.data?.length === 1) {
            router.push("/account/integrations");
          }

          queryClient.invalidateQueries({
            queryKey: integrationsKeys.pelicanSites(
              String(user?.data?.accountId ?? ""),
            ),
          });

          queryClient.invalidateQueries({
            queryKey: integrationsKeys.thermostats(
              String(user?.data?.id ?? ""),
            ),
          });

          queryClient.invalidateQueries({
            queryKey: ["linked-thermostats"],
          });
        },
        onError: () => {
          toast.error(
            "Unable to disconnect Pelican account, please try again",
            {
              id: toastId.current,
            },
          );
        },
      });
      onOpenChange(false);
    }
  };

  return (
    <Dialog modal open={open} onOpenChange={onOpenChange}>
      <Appear open={open}>
        <DialogContent className="rounded-lg bg-white p-8 sm:min-w-[500px]">
          <div>
            <h4 className="m-0 mb-4 text-2xl font-semibold">{title}</h4>
            <p className="m-0 mb-4 text-base">{description}</p>
          </div>

          <DialogFooter className="mt-6 flex justify-end gap-2">
            <Button variant="outlined" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button onClick={handleConfirm}>Disconnect</Button>
          </DialogFooter>
        </DialogContent>
      </Appear>
    </Dialog>
  );
}
