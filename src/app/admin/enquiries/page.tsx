import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { enquiries } from "@/db/schema";
import { authorized } from "../../data";
import ShowOlder, { rowLimit } from "@/components/admin/show-older";
import EnquiriesTable, {
  type EnquiryRow,
} from "@/components/admin/enquiries-table";

export const dynamic = "force-dynamic";

export default async function EnquiriesPage({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  if (!(await authorized())) return null;
  let rows: EnquiryRow[] = [];
  let total = 0;
  const limit = rowLimit((await searchParams).show);
  try {
    const db = await getDb();
    rows = (
      await db.select().from(enquiries).orderBy(desc(enquiries.createdAt)).limit(limit)
    ).map((e) => ({
      id: e.id,
      name: e.name,
      contact: e.contact,
      message: e.message,
      status: e.status,
      createdAt: e.createdAt.toISOString(),
    }));
    total = await db.$count(enquiries);
  } catch {
    // Table shows its empty state when the DB is unavailable.
  }
  return (
    <>
      <EnquiriesTable rows={rows} />
      <ShowOlder shown={rows.length} total={total} />
    </>
  );
}
