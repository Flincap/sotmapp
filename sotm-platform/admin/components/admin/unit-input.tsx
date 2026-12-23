import * as React from "react";
import { cn } from "@/lib/utils";

/** Number input with a fixed unit shown at the end, so only the number is typed. */
export function UnitInput({
  unit,
  className,
  ...props
}: React.ComponentProps<"input"> & { unit: string }) {
  return (
    <div
      className={cn(
        "border-input flex h-9 w-full overflow-hidden rounded-md border shadow-xs",
        "focus-within:border-ring focus-within:ring-ring/50 focus-within:ring-[3px]",
        "has-[[aria-invalid=true]]:border-destructive",
        className,
      )}
    >
      <input
        type="number"
        inputMode="decimal"
        className="min-w-0 flex-1 bg-transparent px-3 text-base outline-none md:text-sm"
        {...props}
      />
      <span className="text-muted-foreground bg-muted flex items-center border-l px-3 text-sm">
        {unit}
      </span>
    </div>
  );
}
