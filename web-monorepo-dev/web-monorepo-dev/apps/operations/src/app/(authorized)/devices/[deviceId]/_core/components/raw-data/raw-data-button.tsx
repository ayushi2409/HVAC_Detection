import { Button } from "@nclarity/ui";
import { CodeBracketSquareIcon } from "@heroicons/react/24/outline";
import Link from "next/link";

export type RawDataButtonProps = {
  deviceId: string;
};

export function RawDataButton({ deviceId }: RawDataButtonProps) {
  return (
    <Link
      href={`/devices/${deviceId}/raw`}
      scroll={false}
      className="no-underline"
    >
      <Button variant="secondary" size="medium">
        <CodeBracketSquareIcon className="h-4 w-4" />
        Raw Data
      </Button>
    </Link>
  );
}
