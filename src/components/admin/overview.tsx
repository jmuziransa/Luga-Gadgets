"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { animate, motion } from "motion/react";
import {
  ArrowRight,
  ChevronRight,
  Mail,
  Package,
  ShoppingBag,
  Store,
  Warehouse,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { BarChart, DonutChart, LineChart, type DonutItem, type SeriesPoint } from "./charts";
import { timeAgo } from "@/lib/time";

export type OverviewData = {
  products: number;
  hidden: number;
  stockValueUgx: string;
  stockValueUsd: string;
  enquiries: number;
  newEnquiries: number;
  leads: number;
  leadsWeek: number;
  series: SeriesPoint[];
  stockByCategory: DonutItem[];
  productsByCategory: DonutItem[];
  recent: { id: number; name: string; snippet: string; createdAt: string }[];
};

const pastels = ["bg-good/10 text-good", "bg-brand/10 text-brand", "bg-violet/10 text-violet", "bg-magenta/10 text-magenta"];

export default function Overview({ data }: { data: OverviewData }) {
  return (
    <div className="flex flex-col gap-4">
      {/* KPI strip */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Kpi
          i={0}
          icon={Package}
          title="Total Products"
          value={String(data.products)}
          badge={
            data.hidden > 0
              ? { text: `${data.hidden} hidden`, variant: "neutral" }
              : { text: "All live", variant: "success" }
          }
        />
        <Kpi
          i={1}
          icon={Warehouse}
          title="Stock Value"
          value={data.stockValueUgx}
          badge={{ text: `≈ ${data.stockValueUsd}`, variant: "default" }}
        />
        <Kpi
          i={2}
          icon={Mail}
          title="Enquiries"
          value={String(data.enquiries)}
          badge={
            data.newEnquiries > 0
              ? { text: `${data.newEnquiries} new`, variant: "danger" }
              : { text: "No new", variant: "success" }
          }
        />
        <Kpi
          i={3}
          icon={ShoppingBag}
          title="Order Leads"
          value={String(data.leads)}
          badge={
            data.leadsWeek > 0
              ? { text: `${data.leadsWeek} this week`, variant: "success" }
              : { text: "This week", variant: "neutral" }
          }
        />
      </div>

      {/* Activity chart + recent enquiries */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Store Activity</CardTitle>
              <CardDescription>
                Enquiries &amp; leads over the last 14 days
              </CardDescription>
            </div>
            <Badge variant="outline">Last 14 days</Badge>
          </CardHeader>
          <CardContent>
            <LineChart points={data.series} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Enquiries</CardTitle>
              <CardDescription>From the contact form</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/admin/enquiries">
                All <ChevronRight className="size-3.5" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="flex flex-col gap-1">
            {data.recent.length ? (
              data.recent.map((e, i) => (
                <Link
                  key={e.id}
                  href="/admin/enquiries"
                  className="flex items-center gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-canvas"
                >
                  <span
                    className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${pastels[i % pastels.length]}`}
                  >
                    <Mail className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <b className="block truncate text-[13px] font-bold text-ink">
                      {e.name}
                    </b>
                    <span className="block truncate text-[12px] text-muted">
                      {e.snippet}
                    </span>
                  </span>
                  <span className="shrink-0 text-[11px] font-semibold text-muted">
                    {timeAgo(e.createdAt)}
                  </span>
                  <ChevronRight className="size-4 shrink-0 text-muted" />
                </Link>
              ))
            ) : (
              <p className="px-2 py-8 text-center text-[13px] font-medium text-muted">
                No enquiries yet — messages from the contact form appear here.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Bottom row: donut, bars, CTA */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Stock by Category</CardTitle>
            <CardDescription>Units in stock right now</CardDescription>
          </CardHeader>
          <CardContent>
            <DonutChart items={data.stockByCategory} centerLabel="in stock" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Products by Category</CardTitle>
            <CardDescription>Live products in the catalog</CardDescription>
          </CardHeader>
          <CardContent>
            <BarChart items={data.productsByCategory} />
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-brand/20 bg-gradient-to-br from-brand/10 via-[#eef4ff] to-teal/15">
          <CardContent className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
            <span className="flex size-16 items-center justify-center rounded-full bg-white shadow-sm">
              <Store className="size-7 text-brand" />
            </span>
            <p className="text-[15px] font-bold leading-snug text-ink">
              Update products, prices and policies in the store manager
            </p>
            <Button variant="outline" className="w-full bg-white/80" asChild>
              <Link href="/admin/store">
                Open store settings <ArrowRight className="size-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Kpi({
  icon: Icon,
  title,
  value,
  badge,
  i,
}: {
  icon: LucideIcon;
  title: string;
  value: string;
  badge: { text: string; variant: "default" | "success" | "danger" | "neutral" };
  i: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: i * 0.06, ease: "easeOut" }}
    >
      <Card className="h-full">
        <CardContent className="p-3.5 sm:p-5">
          <div className="mb-3 flex items-center justify-between">
            <span className="flex size-9 items-center justify-center rounded-full bg-brand/10 text-brand">
              <Icon className="size-4.5" />
            </span>
            <Badge variant={badge.variant}>{badge.text}</Badge>
          </div>
          <p className="text-[12px] font-semibold text-muted">{title}</p>
          <p className="mt-0.5 truncate text-xl sm:text-2xl font-extrabold tracking-tight text-ink">
            <motion.span key={value} className="inline-block" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              <CountUp value={value} />
            </motion.span>
          </p>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const match = value.match(/\d[\d,.]*/);
    if (!match) return;
    const digits = match[0].split(".")[1]?.length ?? 0;
    const controls = animate(0, Number(match[0].replace(/,/g, "")), {
      duration: 1,
      ease: "linear",
      onUpdate: (n) => {
        const text = n.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
        if (ref.current) ref.current.textContent = value.replace(match[0], text);
      },
    });
    return () => controls.stop();
  }, [value]);
  return <span ref={ref}>{value}</span>;
}
