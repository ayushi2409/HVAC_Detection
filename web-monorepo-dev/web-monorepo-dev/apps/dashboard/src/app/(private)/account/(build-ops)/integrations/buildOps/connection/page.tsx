"use client";

import { Button, TextField, toast } from "@nclarity/ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import React, { useEffect, useMemo, useState } from "react";

import CredentialsFields from "@/app/(private)/account/(build-ops)/integrations/buildOps/_core/components/CredentialsFields";
import { useConnectBuildOps } from "@/app/(private)/account/(build-ops)/integrations/buildOps/_core/hooks/useConnectBuildOps";
import { useBuildOpsTabActions } from "@/app/(private)/account/(build-ops)/integrations/buildOps/_core/store/use-buildops-tab-actions";
import { ConfirmationModal } from "@/app/(private)/account/_core/components/confirmationModal";
import { integrationsKeys } from "@/app/(private)/account/_core/integrationsKeys";
import { IntegrationsService } from "@/app/(private)/account/_core/services";

export default function ConnectionTab() {
  const [isEditing, setIsEditing] = useState(false);
  const [isDisconnectModalOpen, setIsDisconnectModalOpen] = useState(false);
  const queryClient = useQueryClient();
  const router = useRouter();
  const { data: connectionData } = useQuery({
    queryKey: integrationsKeys.buildopsConnection(),
    queryFn: () => IntegrationsService.getBuildOpsConnection(),
    staleTime: Infinity,
  });

  const { fields, errors, handleChange, reset, connect, isLoading } =
    useConnectBuildOps(
      () => {
        queryClient.invalidateQueries({
          queryKey: integrationsKeys.buildopsConnection(),
        });
        setIsEditing(false);
        toast.success("Credentials updated successfully");
      },
      () => {
        toast.error("Failed to update credentials. Please try again.");
      },
    );

  const disconnectMutation = useMutation({
    mutationFn: () => IntegrationsService.disconnectBuildOps(),
    onSuccess: () => {
      toast.success("BuildOps disconnected successfully");
      router.push("/account/integrations");
      queryClient.removeQueries({
        queryKey: integrationsKeys.buildopsConnection(),
      });
    },
    onError: () => {
      toast.error("Failed to disconnect BuildOps. Please try again.");
    },
  });

  function handleStartEditing() {
    reset(connectionData?.metadata?.tenantId ?? "");
    setIsEditing(true);
  }

  function handleDiscard() {
    reset();
    setIsEditing(false);
  }

  const displayFields = isEditing
    ? fields
    : {
        clientId: "••••••••••••",
        clientSecret: "••••••••••••",
        tenantId: connectionData?.metadata?.tenantId ?? "",
      };

  const isConnected = !!connectionData?.status;
  const isDisconnecting = disconnectMutation.isLoading;

  const tabActions = useMemo(
    () =>
      isEditing ? (
        <React.Fragment>
          <Button
            variant="outlined"
            className="hover:bg-brand-100 hover:text-brand-500 border-none bg-transparent text-gray-800"
            onClick={handleDiscard}
          >
            Discard Changes
          </Button>
          <Button disabled={isLoading} onClick={connect}>
            {isLoading ? "Saving..." : "Apply Changes"}
          </Button>
        </React.Fragment>
      ) : (
        <React.Fragment>
          {isConnected ? (
            <Button
              variant="outlined"
              className="hover:bg-brand-100 hover:text-brand-500 border-none bg-transparent text-gray-800"
              disabled={isDisconnecting}
              onClick={() => setIsDisconnectModalOpen(true)}
            >
              {isDisconnecting ? "Disconnecting..." : "Disconnect BuildOps"}
            </Button>
          ) : null}
          <Button onClick={handleStartEditing}>Edit Credentials</Button>
        </React.Fragment>
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isEditing, isLoading, isConnected, isDisconnecting, connect],
  );

  useEffect(() => {
    useBuildOpsTabActions.setState({ node: tabActions, titleSuffix: null });

    return () => {
      useBuildOpsTabActions.setState({ node: null, titleSuffix: null });
    };
  }, [tabActions]);

  return (
    <div className="flex flex-col p-6">
      <div className="flex max-w-lg flex-col gap-4 *:mb-0">
        <TextField
          disabled
          required
          label="Status"
          value={connectionData?.status ?? "Disconnected"}
          className="my-0 max-w-lg p-0"
          LabelProps={{
            className:
              "static mb-2 bg-transparent px-0 text-sm font-medium text-gray-700",
          }}
        />

        <CredentialsFields
          fields={displayFields}
          errors={isEditing ? errors : {}}
          disabled={!isEditing}
          onChange={handleChange}
        />
      </div>

      <ConfirmationModal
        open={isDisconnectModalOpen}
        title="Disconnect BuildOps"
        description="Are you sure you want to disconnect the BuildOps integration? This will remove all credentials and you will need to reconnect to use BuildOps features."
        onOpenChange={setIsDisconnectModalOpen}
        onConfirm={() => disconnectMutation.mutateAsync()}
      />
    </div>
  );
}
