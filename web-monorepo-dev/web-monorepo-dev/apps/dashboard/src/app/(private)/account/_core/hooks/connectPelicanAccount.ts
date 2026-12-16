import { toast } from "@nclarity/ui";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { IntegrationsService } from "../services";

const pelicanFormSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export function useConnectPelicanAccount() {
  const form = useForm({
    defaultValues: {
      username: "",
      password: "",
    },
    resolver: zodResolver(pelicanFormSchema),
  });

  const mutation = useMutation({
    mutationFn: IntegrationsService.connectPelican,
    mutationKey: ["connect-pelican"],
    onSuccess: () => {
      toast.success("Pelican account connected successfully");
    },
    onError: () => {
      toast.error("Failed to connect Pelican account");
    },
    onMutate: () => {
      toast.info("Connecting Pelican account...");
    },
  });

  const onSubmit = (data: { username: string; password: string }) => {
    mutation.mutate(data);
  };

  return {
    form,
    onSubmit,
    mutation,
  };
}
