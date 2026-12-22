import { getDb } from "@/db";
import { activity } from "@/db/schema";

// Best-effort activity logging for the dashboard timeline; never throws so a
// logging failure cannot break the action that triggered it.
export async function logActivity(type: string, detail: string) {
  try {
    const db = await getDb();
    await db.insert(activity).values({ type, detail });
  } catch {
    // Activity logging is optional bookkeeping.
  }
}
