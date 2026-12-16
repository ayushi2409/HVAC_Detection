"use client";

import { Dialog, DialogClose, DialogContent } from "@nclarity/ui";

export function CredentialsHelpModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent asChild>
        <div className="flex w-full max-w-[560px] flex-col gap-5 p-8">
          <div className="flex items-center justify-between">
            <h3 className="m-0 text-xl font-semibold">
              Need Help Finding Your Credentials
            </h3>
            <DialogClose>Close</DialogClose>
          </div>

          <p className="m-0 text-sm text-gray-600">
            If you haven&apos;t already done so, reach out to BuildOps support
            or your account manager to request a user called{" "}
            <strong>&quot;nClarity Admin&quot;</strong> with tenant admin
            permissions be added to your account. Two values will be provided to
            you:
          </p>

          <div className="flex flex-col gap-3">
            <div>
              <p className="m-0 text-sm font-semibold">Client ID</p>
              <p className="m-0 text-sm text-gray-600">
                The Client ID identifies your application within the BuildOps
                API platform.
              </p>
            </div>

            <div>
              <p className="m-0 text-sm font-semibold">Client Secret</p>
              <p className="m-0 text-sm text-gray-600">
                The Client Secret is a key that is provided as a client-side
                secret needed to authenticate the Client ID.
              </p>
            </div>
          </div>

          <p className="m-0 text-sm text-gray-600">
            In addition, you should be aware of the BuildOps Tenant ID tied to
            your account:
          </p>

          <div>
            <p className="m-0 text-sm font-semibold">Tenant ID</p>
            <p className="m-0 text-sm text-gray-600">
              The unique identifier provided by BuildOps that is tied to your
              account.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
