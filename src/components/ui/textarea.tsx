import * as React from "react";
import { cn } from "@/lib/utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "m-0 flex min-h-16 w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink shadow-sm transition-colors placeholder:text-muted/70 focus-visible:border-brand/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/25 disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
