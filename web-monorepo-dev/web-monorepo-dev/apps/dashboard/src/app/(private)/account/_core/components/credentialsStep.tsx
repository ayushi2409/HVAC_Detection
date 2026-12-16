import { Button, DialogFooter, TextField } from "@nclarity/ui";
import { useRouter } from "next/navigation";
import { Fragment, useEffect } from "react";
import { Controller } from "react-hook-form";

import { useConnectPelicanAccount } from "../hooks/useConnectPelicanAccount";
import { usePelicanSitesStore } from "../store";

export function CredentialsStep({
  setStep,
}: {
  setStep: (step: string) => void;
}) {
  const { setIsConnectPelicanModalOpen } = usePelicanSitesStore();
  const { connectForm, connectMutation, onSubmitCredentials } =
    useConnectPelicanAccount();
  const router = useRouter();

  useEffect(() => {
    if (connectMutation.isSuccess) {
      setStep("mapping");
    }
  }, [connectMutation.isSuccess, setStep]);

  if (connectMutation.isLoading && !connectMutation.isSuccess) {
    return (
      <div className="flex flex-col items-center justify-center gap-2">
        <div className="border-brand-300 m-5 h-12 w-12 animate-spin rounded-full border-4 border-t-4 border-solid border-t-transparent" />
        <p className="text-center text-sm text-gray-600">
          Connecting to Pelican…
        </p>
      </div>
    );
  }

  return (
    <Fragment>
      <form className="flex flex-col gap-2">
        <Controller
          control={connectForm.control}
          name="username"
          render={({ field, fieldState }) => (
            <TextField
              {...field}
              required
              isFullWidth
              label="Username"
              invalid={!!fieldState.error}
              helperText={fieldState.error?.message}
              disabled={connectMutation.isLoading}
            />
          )}
        />

        <Controller
          control={connectForm.control}
          name="password"
          render={({ field, fieldState }) => (
            <TextField
              {...field}
              required
              isFullWidth
              label="Password"
              type="password"
              invalid={!!fieldState.error}
              helperText={fieldState.error?.message}
              disabled={connectMutation.isLoading}
            />
          )}
        />
      </form>

      <DialogFooter>
        <Button
          variant="outlined"
          onClick={() => {
            router.push("/account/integrations");
            setIsConnectPelicanModalOpen(false);
            setStep("credentials");
          }}
        >
          Cancel
        </Button>
        <Button
          disabled={connectMutation.isLoading}
          onClick={() => {
            connectForm.handleSubmit(onSubmitCredentials)();
          }}
        >
          Connect
        </Button>
      </DialogFooter>
    </Fragment>
  );
}
