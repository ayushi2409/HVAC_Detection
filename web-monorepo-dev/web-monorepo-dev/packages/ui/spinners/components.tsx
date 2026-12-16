import { cn } from "../utils";

export function Spinner({ size = "default" }: { size?: "small" | "default" }) {
  return (
    <div
      className={cn(
        "border-y-brand-500 animate-spinner aspect-square rounded-full border-solid border-x-white",
        size === "small" ? "w-4 border-2" : "w-14 border-8",
      )}
    />
  );
}
