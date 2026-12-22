import * as React from "react";
import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "m-0 flex h-9 w-full min-w-0 rounded-xl border border-line bg-white px-3 py-1 text-sm text-ink shadow-sm transition-colors placeholder:text-muted/70 focus-visible:border-brand/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/25 disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
