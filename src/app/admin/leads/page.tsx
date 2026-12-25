import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { leads } from "@/db/schema";
import { authorized } from "../../data";
import ShowOlder, { rowLimit } from "@/components/admin/show-older";
import LeadsTable, { type LeadRow } from "@/components/admin/leads-table";

export const dynamic = "force-dynamic";

export default async function LeadsPage({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  if (!(await authorized())) return null;
  let rows: LeadRow[] = [];
  let total = 0;
  const limit = rowLimit((await searchParams).show);
  try {
    const db = await getDb();
    rows = (
      await db.select().from(leads).orderBy(desc(leads.createdAt)).limit(limit)
    ).map((l) => ({
      id: l.id,
      kind: l.kind,
      items: l.items,
      total: l.total,
      status: l.status,
      createdAt: l.createdAt.toISOString(),
    }));
    total = await db.$count(leads);
  } catch {
    // Table shows its empty state when the DB is unavailable.
  }
  return (
    <>
      <LeadsTable rows={rows} />
      <ShowOlder shown={rows.length} total={total} />
    </>
  );
}
