import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { activity } from "@/db/schema";
import { authorized } from "../../data";
import ActivityFeed, { type ActivityRow } from "@/components/admin/activity-feed";

export const dynamic = "force-dynamic";

export default async function ActivityPage() {
  if (!(await authorized())) return null;
  let rows: ActivityRow[] = [];
  try {
    const db = await getDb();
    rows = (
      await db
        .select()
        .from(activity)
        .orderBy(desc(activity.createdAt))
        .limit(80)
    ).map((a) => ({
      id: a.id,
      type: a.type,
      detail: a.detail,
      createdAt: a.createdAt.toISOString(),
    }));
  } catch {
    // Feed shows its empty state when the DB is unavailable.
  }
  return <ActivityFeed rows={rows} />;
}
