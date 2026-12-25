import { sql } from "drizzle-orm";
import { redirect } from "next/navigation";
import { authorized } from "@/app/data";
import { getDb } from "@/db";

export default async function Page() {
  if (!(await authorized())) redirect("/admin");
  const db = await getDb();
  const result = await db.execute(sql`SELECT key, SUM(n)::int AS total FROM stats WHERE day > CURRENT_DATE - 30 GROUP BY key ORDER BY total DESC LIMIT 100`);
  const rows = result.rows as { key: string; total: number }[];
  const groups = [
    ["Most viewed pages", rows.filter((r) => !r.key.startsWith("search:"))],
    ["Searches that found nothing", rows.filter((r) => r.key.startsWith("search:"))],
  ] as const;
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {groups.map(([title, list]) => (
        <section key={title} className="min-w-0 rounded-2xl border border-line bg-white p-5">
          <h2 className="text-[15px] font-extrabold text-ink">{title}</h2>
          <p className="mb-3 text-[12px] text-muted">Last 30 days</p>
          {list.slice(0, 15).map((r) => (
            <div key={r.key} className="flex justify-between gap-3 border-b border-line py-2 text-[13px]">
              <span className="truncate">{r.key.replace("search:", "")}</span>
              <b>{r.total}</b>
            </div>
          ))}
          {!list.length && <p className="text-[13px] text-muted">Nothing yet.</p>}
        </section>
      ))}
    </div>
  );
}
