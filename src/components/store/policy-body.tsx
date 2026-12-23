"use client";
import { policies } from "@/app/catalog";
import { useStore } from "./context";
import { useReveal } from "./use-reveal";

// Policy pages (warranty, shipping, returns, privacy, terms) share this body.
export default function PolicyBody({ page }: { page: string }) {
  const { store } = useStore();
  const reveal = useReveal<HTMLParagraphElement>();
  return (
    <main className="document">
      <h1>{store.policyTitles?.[page] || policies[page]}</h1>
      <p ref={reveal}>{store.policies[page]}</p>
    </main>
  );
}
