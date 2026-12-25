import { desc, eq } from "drizzle-orm";
import { isLive } from "@/app/catalog";
import { getDb } from "@/db";
import { enquiries, leads } from "@/db/schema";
import { authorized, readStore } from "../data";
import Overview, { type OverviewData } from "@/components/admin/overview";

export const dynamic = "force-dynamic";

const donutColors = ["#0767eb", "#4ecca3", "#e459c6", "#9b7bf0", "#9aa0b0"];

export default async function AdminOverview() {
  if (!(await authorized())) return null;
  const store = await readStore();

  const live = store.products.filter(isLive);
  const hidden = store.products.length - live.length;
  const stockValue = live.reduce(
    (a, p) => a + p.variants.reduce((s, v) => s + v.ugx * v.stock, 0),
    0,
  );
  // Compact money for the KPI card (112,057,460 → "UGX 112.1M").
  const stockCompact =
    stockValue >= 1_000_000
      ? "UGX " +
        (stockValue / 1_000_000).toFixed(1).replace(/\.0$/, "") +
        "M"
      : "UGX " + stockValue.toLocaleString("en-US");

  let enquiryRows: (typeof enquiries.$inferSelect)[] = [];
  let leadRows: (typeof leads.$inferSelect)[] = [];
  try {
    const db = await getDb();
    [enquiryRows, leadRows] = await Promise.all([
      db.select().from(enquiries).orderBy(desc(enquiries.createdAt)).limit(400),
      db.select().from(leads).orderBy(desc(leads.createdAt)).limit(400),
    ]);
  } catch {
    // Charts fall back to empty data when the DB is unavailable.
  }

  // 14-day activity series for the line chart.
  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - (13 - i));
    return d;
  });
  const series = days.map((day) => {
    const sameDay = (t: Date) => t.toDateString() === day.toDateString();
    return {
      label: day.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
      enquiries: enquiryRows.filter((e) => sameDay(e.createdAt)).length,
      leads: leadRows.filter((l) => sameDay(l.createdAt)).length,
    };
  });

  let totals = [enquiryRows.length, leadRows.length, 0];
  try {
    const db = await getDb();
    totals = await Promise.all([db.$count(enquiries), db.$count(leads), db.$count(enquiries, eq(enquiries.status, "new"))]);
  } catch {}
  const weekAgo = days[7].getTime();
  const data: OverviewData = {
    products: live.length,
    hidden,
    stockValueUgx: stockCompact,
    stockValueUsd:
      "USD " +
      (stockValue / (store.rate || 3700)).toLocaleString("en-US", {
        maximumFractionDigits: 0,
      }),
    enquiries: totals[0],
    newEnquiries: totals[2],
    leads: totals[1],
    leadsWeek: leadRows.filter((l) => l.createdAt.getTime() >= weekAgo).length,
    series,
    stockByCategory: store.categories.map((c, i) => ({
      label: c,
      value: live
        .filter((p) => p.category === c)
        .reduce((a, p) => a + p.variants.reduce((s, v) => s + v.stock, 0), 0),
      color: donutColors[i % donutColors.length],
    })),
    productsByCategory: store.categories.map((c, i) => ({
      label: c,
      value: live.filter((p) => p.category === c).length,
      color: donutColors[i % donutColors.length],
    })),
    recent: enquiryRows.slice(0, 5).map((e) => ({
      id: e.id,
      name: e.name,
      snippet: e.message.replace(/\s+/g, " ").slice(0, 64),
      createdAt: e.createdAt.toISOString(),
    })),
  };

  return <Overview data={data} />;
}
