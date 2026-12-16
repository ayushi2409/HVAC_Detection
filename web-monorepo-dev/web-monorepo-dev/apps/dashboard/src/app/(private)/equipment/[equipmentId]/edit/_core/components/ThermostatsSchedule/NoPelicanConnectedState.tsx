import { Button, IconButton } from "@nclarity/ui";
import { XMarkIcon } from "@heroicons/react/24/outline";
import Link from "next/link";

type Props = {
  onClose: () => void;
};

export function NoPelicanConnectedState({ onClose }: Props) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 p-12 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
        <span className="text-3xl">🔌</span>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-gray-900">
          No Pelican Account Connected
        </h3>
        <p className="mt-2 text-sm text-gray-500">
          You don&apos;t have any Pelican sites linked to your account.
          <br />
          Please link a Pelican account to proceed.
        </p>
      </div>

      <Link href="/account/integrations">
        <Button className="bg-brand-700 hover:bg-brand-800 text-white">
          Connect Pelican Account
        </Button>
      </Link>

      <div className="absolute right-4 top-4">
        <IconButton variant="outlined" onClick={onClose}>
          <XMarkIcon className="h-6 w-6" />
        </IconButton>
      </div>
    </div>
  );
}
