import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { staff } from "@/db/schema";
import { authorized } from "../../data";
import StaffManager, {
  type StaffRow,
} from "@/components/admin/staff-manager";

export const dynamic = "force-dynamic";

export default async function StaffPage() {
  if (!(await authorized())) return null;
  let rows: StaffRow[] = [];
  try {
    const db = await getDb();
    rows = (
      await db.select().from(staff).orderBy(desc(staff.createdAt)).limit(200)
    ).map((s) => ({
      id: s.id,
      name: s.name,
      role: s.role,
      phone: s.phone,
      email: s.email,
      active: s.active,
    }));
  } catch {
    // Manager shows its empty state when the DB is unavailable.
  }
  return <StaffManager rows={rows} />;
}
