import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { leads } from "@/db/schema";
import { authorized } from "../../data";
import LeadsTable, { type LeadRow } from "@/components/admin/leads-table";

export const dynamic = "force-dynamic";

export default async function LeadsPage() {
  if (!(await authorized())) return null;
  let rows: LeadRow[] = [];
  try {
    const db = await getDb();
    rows = (
      await db.select().from(leads).orderBy(desc(leads.createdAt)).limit(300)
    ).map((l) => ({
      id: l.id,
      kind: l.kind,
      items: l.items,
      total: l.total,
      status: l.status,
      createdAt: l.createdAt.toISOString(),
    }));
  } catch {
    // Table shows its empty state when the DB is unavailable.
  }
  return <LeadsTable rows={rows} />;
}
