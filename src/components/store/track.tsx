"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { track } from "@/lib/actions";
import { useStore } from "./context";

export default function Track() {
  const path = usePathname();
  const { query, products } = useStore();
  useEffect(() => void track(path), [path]);
  useEffect(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2 || products.some((p) => `${p.name} ${p.category} ${p.specs}`.toLowerCase().includes(q))) return;
    const timer = setTimeout(() => void track(`search:${q}`), 1200);
    return () => clearTimeout(timer);
  }, [query, products]);
  return null;
}
