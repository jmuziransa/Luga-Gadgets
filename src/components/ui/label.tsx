"use client";
import * as React from "react";
import * as LabelPrimitive from "@radix-ui/react-label";
import { cn } from "@/lib/utils";

function Label({
  className,
  ...props
}: React.ComponentProps<typeof LabelPrimitive.Root>) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={cn(
        "flex flex-col gap-1.5 text-[13px] font-semibold text-ink [&_small]:font-normal [&_small]:text-muted",
        className,
      )}
      {...props}
    />
  );
}

export { Label };
