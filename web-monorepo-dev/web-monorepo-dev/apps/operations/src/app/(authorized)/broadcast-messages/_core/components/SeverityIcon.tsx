import {
  ExclamationCircleIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
} from "@heroicons/react/24/solid";

export function SeverityIcon({
  severity,
  className = "h-5 w-5",
}: {
  severity: string;
  className?: string;
}) {
  if (severity === "Urgent") {
    return <ExclamationCircleIcon className={className + " text-red-500"} />;
  }
  if (severity === "Warning") {
    return (
      <ExclamationTriangleIcon className={className + " text-yellow-500"} />
    );
  }

  return <InformationCircleIcon className={className + " text-blue-500"} />;
}
