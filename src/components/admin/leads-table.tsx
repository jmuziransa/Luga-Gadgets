"use client";
import { useState, useTransition } from "react";
import { ShoppingBag } from "lucide-react";
import { deleteLead, setLeadStatus } from "@/app/admin/actions";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import RecordList from "./record-list";

export type LeadRow = {
  id: number;
  kind: string;
  items: string;
  total: string;
  status: string;
  createdAt: string;
};

const statusVariant: Record<
  string,
  "default" | "violet" | "success" | "danger"
> = {
  new: "default",
  contacted: "violet",
  won: "success",
  lost: "danger",
};

const statusLabel: Record<string, string> = {
  new: "New",
  contacted: "Contacted",
  won: "Won",
  lost: "Lost",
};

export default function LeadsTable({ rows }: { rows: LeadRow[] }) {
  const [filter, setFilter] = useState("All");
  const [pending, start] = useTransition();
  const filters = ["All", "New", "Contacted", "Won", "Lost"];
  const shown = rows.filter(
    (r) => filter === "All" || statusLabel[r.status] === filter,
  );
  return (
    <Card>
      <CardHeader className="flex-row flex-wrap items-center justify-between gap-3">
        <div>
          <CardTitle>Order leads</CardTitle>
          <CardDescription>
            Captured when customers click “Order via WhatsApp” or “Order by
            Email”
          </CardDescription>
        <a className="text-[13px] font-semibold text-brand" href="/admin/export/leads" download>Download for Excel</a>
        </div>
        <div className="flex flex-wrap gap-1 rounded-xl bg-canvas p-1">
          {filters.map((f) => (
            <button
              key={f}
              className={
                "cursor-pointer rounded-lg px-3 py-1 text-[12px] font-semibold transition-colors " +
                (filter === f
                  ? "bg-white text-ink shadow-sm"
                  : "text-muted hover:text-ink")
              }
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
      </CardHeader>
      <CardContent>
        {rows.length ? (
          <RecordList
            onDelete={(id) => start(() => void deleteLead(id))}
            items={rows.map((row) => {
              const lines = row.items.split("\n").filter(Boolean);
              const via = row.kind === "email" ? "Email" : "WhatsApp";
              return {
                id: row.id,
              show: shown.includes(row),
                createdAt: row.createdAt,
                title: lines[0] + (lines.length > 1 ? ` +${lines.length - 1} more` : ""),
                lines: [`${row.total} · ${via}`],
                side: <Badge variant={statusVariant[row.status]}>{statusLabel[row.status]}</Badge>,
                detail: (
                  <>
                    <p>{row.items}</p>
                    <p><b>Total:</b> {row.total} · <b>Via:</b> {via}</p>
                    <select aria-label="Status" disabled={pending} className="rounded-lg border border-line p-2" value={row.status} onChange={(e) => start(() => void setLeadStatus(row.id, e.target.value))}>
                      {Object.entries(statusLabel).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                    </select>
                  </>
                ),
              };
            })}
          />
        ) : null}
        {!shown.length && (
          <div className="flex flex-col items-center gap-2 py-14 text-center">
            <span className="flex size-11 items-center justify-center rounded-full bg-canvas text-muted">
              <ShoppingBag className="size-5" />
            </span>
            <p className="text-[13px] font-semibold text-muted">
              {rows.length
                ? "No leads in this view."
                : "No leads yet — order-link clicks from the shop appear here."}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
