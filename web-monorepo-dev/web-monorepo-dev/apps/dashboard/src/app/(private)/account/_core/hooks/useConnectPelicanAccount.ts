import { toast } from "@nclarity/ui";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { HTTPError } from "ky";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { IntegrationsService, PelicanSite } from "../services";
import { usePelicanSitesStore } from "../store";
import { useDeletePelicanCredentials } from "./useDeletePelicanCredentials";

const pelicanFormSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

const linkFormSchema = z.object({
  pelicanSiteId: z.string().optional(),
  buildingId: z.string().min(1),
  domain: z.string().min(1),
  name: z.string().min(1),
});

export type ConnectStep = "credentials" | "mapping";

type PelicanCredentials = z.infer<typeof pelicanFormSchema>;
type LinkPelicanSite = z.infer<typeof linkFormSchema>;

async function handlePelicanConnection(
  integrationId: string,
  setSites: (sites: PelicanSite[]) => void,
) {
  const sites = await IntegrationsService.getSitesOfCurrentPelicanIntegration(
    integrationId,
  );

  if (!sites || sites.length === 0) {
    throw new Error("NO_SITES_FOUND");
  }

  setSites(sites);
}

export function useConnectPelicanAccount() {
  const {
    sites,
    setSites,
    integrationId,
    setIntegrationId,
    setIsConnectPelicanModalOpen,
  } = usePelicanSitesStore();
  const deletePelicanCredentialsMutation = useDeletePelicanCredentials();
  const queryClient = useQueryClient();
  const router = useRouter();

  const connectForm = useForm<PelicanCredentials>({
    defaultValues: {
      username: "",
      password: "",
    },
    resolver: zodResolver(pelicanFormSchema),
  });

  const linkForm = useForm<LinkPelicanSite>({
    defaultValues: {
      buildingId: "",
      pelicanSiteId: "",
    },
    resolver: zodResolver(linkFormSchema),
  });

  const connectMutation = useMutation({
    mutationKey: ["connect-pelican"],
    mutationFn: async (params: PelicanCredentials) => {
      try {
        return await IntegrationsService.connectPelican(params);
      } catch (error) {
        if (error instanceof HTTPError) {
          const errorData = (await error.response.json()) as {
            message?: string;
          };

          throw new Error(errorData.message || error.message);
        }
        throw error;
      }
    },

    onMutate: () => {
      toast.info("Connecting Pelican account...");
    },

    onSuccess: async (data) => {
      if (!data?.id) {
        toast.error("Failed to connect Pelican account");

        return;
      }

      try {
        await handlePelicanConnection(data.id, setSites);
        toast.success("Pelican account connected successfully");
      } catch {
        toast.error(
          "No sites found for this Pelican account. The integration process has been cancelled.",
        );
        deletePelicanCredentialsMutation.mutate(data.id);
        setSites([]);
      } finally {
        linkForm.setValue("pelicanSiteId", data.id);
        linkForm.setValue("domain", data.domain);
        linkForm.setValue("name", data.name);
        setIntegrationId(data.id);
        queryClient.invalidateQueries({ queryKey: ["pelican-sites"] });
      }
    },

    onError: (error: unknown) => {
      const serverMessage = (error as Error)?.message;
      const errorMessage = serverMessage?.includes(" - ")
        ? serverMessage.split(" - ").slice(1).join(" - ")
        : serverMessage || "Failed to connect Pelican account";

      if (
        errorMessage ===
        "Could not connect to Pelican. Please verify your username and password."
      ) {
        connectForm.setError("username", {
          message: "Invalid username",
        });
        connectForm.setError("password", {
          message: "Invalid password",
        });
      }

      toast.error(errorMessage);
    },
  });

  const linkMutation = useMutation({
    mutationKey: ["link-pelican-site"],
    mutationFn: (links: LinkPelicanSite[]) =>
      IntegrationsService.linkPelicanSites(integrationId!, links),

    onSuccess: () => {
      toast.success("Site linked successfully");

      queryClient.invalidateQueries({ queryKey: ["pelican-sites"] });

      setIsConnectPelicanModalOpen(false);
      setSites([]);
      setIntegrationId(null);
      router.push("/account/integrations/pelican");
    },

    onError: () => {
      toast.error("Failed to link site");
      if (integrationId) {
        deletePelicanCredentialsMutation.mutate(integrationId);
        setSites([]);
        setIntegrationId(null);
      }
    },
  });

  const onSubmitCredentials = (data: PelicanCredentials) => {
    connectMutation.mutate(data);
  };

  const onSubmitLink = (data: LinkPelicanSite[]) => {
    linkMutation.mutate(data);
  };

  return {
    sites,
    integrationId,
    connectForm,
    linkForm,
    connectMutation,
    linkMutation,
    onSubmitCredentials,
    onSubmitLink,
  };
}
