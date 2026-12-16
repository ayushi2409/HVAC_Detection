import { Appear, Dialog, DialogContent } from "@nclarity/ui";
import { useRouter } from "next/navigation";
import { Fragment, useState } from "react";

import { useDeletePelicanCredentials } from "../hooks/useDeletePelicanCredentials";
import { usePelicanSitesStore } from "../store";
import { CredentialsStep } from "./credentialsStep";
import { MappingStep } from "./mappingStep";

export function ConnectPelicanModal() {
  const {
    isConnectPelicanModalOpen,
    setIsConnectPelicanModalOpen,
    integrationId,
    setIntegrationId,
    setSites,
  } = usePelicanSitesStore();
  const router = useRouter();
  const [step, setStep] = useState("credentials");
  const deletePelicanCredentialsMutation = useDeletePelicanCredentials();

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      if (integrationId && step === "mapping") {
        deletePelicanCredentialsMutation.mutate(integrationId);
        setIntegrationId(null);
        setSites([]);
        setStep("credentials");
        router.push("/account/integrations");
      }
      setIsConnectPelicanModalOpen(false);
    } else {
      setIsConnectPelicanModalOpen(true);
    }
  };

  return (
    <Dialog
      modal
      open={isConnectPelicanModalOpen}
      onOpenChange={handleOpenChange}
    >
      <Appear open={isConnectPelicanModalOpen}>
        <DialogContent className="rounded-lg bg-white p-8 sm:min-w-[500px]">
          <div>
            {step === "credentials" ? (
              <Fragment>
                <h4 className="m-0 text-xl font-semibold">
                  Connect Pelican Integration
                </h4>
                <p className="m-0 mb-4 text-base">
                  Enter your Pelican credentials to connect
                </p>
              </Fragment>
            ) : (
              <Fragment>
                <h4 className="m-0 text-xl font-semibold">
                  Link Pelican Sites
                </h4>
                <p className="m-0 mb-4 text-base">
                  Map Pelican sites to nClarity buildings to sync thermostat
                  data
                </p>
              </Fragment>
            )}
          </div>

          {step === "credentials" ? (
            <CredentialsStep setStep={setStep} />
          ) : null}

          {step === "mapping" ? <MappingStep setStep={setStep} /> : null}
        </DialogContent>
      </Appear>
    </Dialog>
  );
}
