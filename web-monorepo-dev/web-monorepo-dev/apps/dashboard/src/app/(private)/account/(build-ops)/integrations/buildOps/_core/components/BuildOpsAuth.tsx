"use client";

import { Button } from "@nclarity/ui";
import { CautionIcon } from "@nclarity/ui/icons";
import BuildOpsLogo from "@nclarity/ui/icons/buildOpsIcon.png";
import Image from "next/image";
import React, { useState } from "react";

import { useConnectBuildOps } from "../hooks/useConnectBuildOps";
import type { State } from "../types/types";
import CredentialsFields from "./CredentialsFields";
import { CredentialsHelpModal } from "./CredentialsHelpModal";

export default function BuildOpsAuth({
  onCancel,
  onAuthSuccess,
}: {
  onAuthSuccess: () => void;
  onCancel: () => void;
}) {
  const [state, setState] = useState<State>("idle");
  const [helpOpen, setHelpOpen] = useState(false);
  const { fields, errors, handleChange, connect } = useConnectBuildOps(
    () => onAuthSuccess(),
    () => setState("error"),
  );

  function handleConnect() {
    const valid = connect();

    if (valid) setState("loading");
  }

  return (
    <div className="connection-card mx-auto my-5 flex min-h-[500px] w-[550px] flex-col justify-center rounded-lg bg-white px-8 py-8 shadow-sm">
      {state === "error" ? (
        <React.Fragment>
          <div className="flex flex-col items-center gap-3 py-4 text-center">
            <CautionIcon />
            <h3 className="m-0">Could not connect to BuildOps</h3>
            <p className="text-md m-0">
              We couldn&apos;t connect to BuildOps with the credentials
              provided.
            </p>
          </div>
          <h3 className="m-0 flex items-center gap-3 text-sm before:ml-2 before:h-px before:flex-1 before:bg-gray-300 before:content-[''] after:mr-2 after:h-px after:flex-1 after:bg-gray-300 after:content-['']">
            Common Issues
          </h3>

          <div className="flex flex-col items-center gap-5 px-4 py-4">
            <div className="error-messege text-center">
              <p className="m-0 text-sm">
                Client ID or Secret may be incorrect
              </p>
              <p className="m-0 text-sm">Tenant ID might be misspelled</p>
              <p className="m-0 text-sm">
                API permissions may not be enabled for this application
              </p>
            </div>
            <Button onClick={() => setState("idle")}>Retry Connecting</Button>
          </div>
        </React.Fragment>
      ) : (
        <React.Fragment>
          <div className="brand-logos flex items-center justify-center gap-4">
            <Image
              src={BuildOpsLogo}
              alt="BuildOps Logo"
              width={68}
              height={68}
              className="rounded-md"
            />
            <Image
              src="/logo192.png"
              alt="nClarity Logo"
              width={68}
              height={68}
            />
          </div>
          {state === "loading" ? (
            <div className="flex flex-col items-center justify-center gap-2 py-4">
              <h3 className="m-0">Connecting to BuildOps</h3>
              <h2 className="m-0">
                <span
                  className="inline-block animate-bounce"
                  style={{ animationDelay: "0ms" }}
                >
                  .
                </span>
                <span
                  className="inline-block animate-bounce"
                  style={{ animationDelay: "150ms" }}
                >
                  .
                </span>
                <span
                  className="inline-block animate-bounce"
                  style={{ animationDelay: "300ms" }}
                >
                  .
                </span>
              </h2>
            </div>
          ) : (
            <React.Fragment>
              <h3 className="text-center">
                Let&apos;s connect nClarity to BuildOps
              </h3>
              <div className="connection-form px-4">
                <CredentialsFields
                  fields={fields}
                  errors={errors}
                  disabled={false}
                  onChange={handleChange}
                />
              </div>
              <CredentialsHelpModal
                open={helpOpen}
                onOpenChange={setHelpOpen}
              />
              <div
                style={{ borderTop: "1px solid #d6d6d6" }}
                className="footer flex items-center justify-between px-4 pt-4"
              >
                <span
                  role="button"
                  tabIndex={0}
                  className="cursor-pointer text-blue-400"
                  onClick={() => setHelpOpen(true)}
                  onKeyDown={(e) => e.key === "Enter" && setHelpOpen(true)}
                >
                  Need Help?
                </span>
                <div className="flex gap-2">
                  <Button variant="outlined" onClick={onCancel}>
                    Cancel
                  </Button>
                  <Button onClick={handleConnect}>Connect</Button>
                </div>
              </div>
            </React.Fragment>
          )}
        </React.Fragment>
      )}
    </div>
  );
}
