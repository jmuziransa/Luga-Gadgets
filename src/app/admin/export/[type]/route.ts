import { desc } from "drizzle-orm";
import { authorized } from "@/app/data";
import { getDb } from "@/db";
import { enquiries, leads } from "@/db/schema";

// Cells that start like a formula are prefixed so spreadsheets treat them as text.
const cell = (value: unknown) => {
  const text = value instanceof Date ? value.toISOString() : String(value ?? "");
  return `"${(/^[=+\-@\t\r]/.test(text) ? `'${text}` : text).replace(/"/g, '""')}"`;
};

export async function GET(_: Request, { params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  if (!(await authorized())) return new Response("Sign in first", { status: 401 });
  if (type !== "leads" && type !== "enquiries") return new Response("Not found", { status: 404 });
  const table = type === "leads" ? leads : enquiries;
  const db = await getDb();
  const rows: Record<string, unknown>[] = await db.select().from(table).orderBy(desc(table.createdAt));
  const keys = Object.keys(rows[0] ?? {});
  const csv = [keys, ...rows.map((r) => keys.map((k) => r[k]))].map((r) => r.map(cell).join(",")).join("\r\n");
  return new Response("\uFEFF" + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${type}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
