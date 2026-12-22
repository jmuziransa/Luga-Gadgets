import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { enquiries } from "@/db/schema";
import { authorized } from "../../data";
import EnquiriesTable, {
  type EnquiryRow,
} from "@/components/admin/enquiries-table";

export const dynamic = "force-dynamic";

export default async function EnquiriesPage() {
  if (!(await authorized())) return null;
  let rows: EnquiryRow[] = [];
  try {
    const db = await getDb();
    rows = (
      await db.select().from(enquiries).orderBy(desc(enquiries.createdAt)).limit(300)
    ).map((e) => ({
      id: e.id,
      name: e.name,
      contact: e.contact,
      message: e.message,
      status: e.status,
      createdAt: e.createdAt.toISOString(),
    }));
  } catch {
    // Table shows its empty state when the DB is unavailable.
  }
  return <EnquiriesTable rows={rows} />;
}
