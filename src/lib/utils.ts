import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// Merges conditional class names and resolves conflicting Tailwind
// utilities (the convention shadcn/ui components are built on).
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
