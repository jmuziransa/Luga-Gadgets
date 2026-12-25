import Link from "next/link";

export const PAGE_SIZE = 300;

// Reads ?show= from the address; anything odd falls back to the first page.
export function rowLimit(show?: string) {
  const n = Math.floor(Number(show));
  return n > PAGE_SIZE && n <= 1_000_000 ? n : PAGE_SIZE;
}

export default function ShowOlder({ shown, total }: { shown: number; total: number }) {
  if (shown >= total) return null;
  return (
    <Link href={`?show=${shown + PAGE_SIZE}`} scroll={false} className="mt-3 block rounded-xl border border-line bg-white p-3 text-center text-[13px] font-semibold text-brand">
      Show older ({total - shown} more)
    </Link>
  );
}
