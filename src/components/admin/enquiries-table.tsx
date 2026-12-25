"use client";
import { useState, useTransition } from "react";
import { deleteEnquiry, setEnquiryStatus } from "@/app/admin/actions";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import ReplyBox from "./reply-box";
import RecordList from "./record-list";

export type EnquiryRow = {
  id: number;
  name: string;
  contact: string;
  message: string;
  status: string;
  createdAt: string;
};

const statusVariant: Record<string, "default" | "success" | "neutral"> = {
  new: "default",
  read: "neutral",
  replied: "success",
};

const filters = ["All", "New", "Read", "Replied"] as const;

export default function EnquiriesTable({ rows }: { rows: EnquiryRow[] }) {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const [pending, start] = useTransition();
  const shown = rows.filter(
    (r) => filter === "All" || r.status === filter.toLowerCase(),
  );
  return (
    <Card>
      <CardHeader className="flex-row flex-wrap items-center justify-between gap-3">
        <div>
          <CardTitle>Contact enquiries</CardTitle>
          <CardDescription>
            Messages sent from the contact form on the website
          </CardDescription>
        <a className="text-[13px] font-semibold text-brand" href="/admin/export/enquiries" download>Download for Excel</a>
        </div>
        <div className="flex gap-1 rounded-xl bg-canvas p-1">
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
            onDelete={(id) => start(() => void deleteEnquiry(id))}
            onOpen={(id) => {
              if (rows.find((r) => r.id === id)?.status === "new") start(() => void setEnquiryStatus(id, "read"));
            }}
            items={rows.map((row) => ({
              id: row.id,
              show: shown.includes(row),
              createdAt: row.createdAt,
              title: row.name,
              lines: [row.contact, row.message],
              side: <Badge variant={statusVariant[row.status]}>{row.status}</Badge>,
              detail: (
                <>
                  <a className="font-semibold text-brand" href={row.contact.includes("@") ? `mailto:${row.contact}` : `tel:${row.contact.replace(/[^+\d]/g, "")}`}>{row.contact}</a>
                  <p>{row.message}</p>
                  <ReplyBox key={row.id} contact={row.contact} name={row.name} onConfirm={() => start(() => void setEnquiryStatus(row.id, "replied"))} />
                  <select aria-label="Status" disabled={pending} className="rounded-lg border border-line p-2" value={row.status} onChange={(e) => start(() => void setEnquiryStatus(row.id, e.target.value))}>
                    {filters.slice(1).map((f) => <option key={f} value={f.toLowerCase()}>{f}</option>)}
                  </select>
                </>
              ),
            }))}
          />
        ) : null}
        {!shown.length && (
          <p className="py-10 text-center text-[13px] text-muted">No enquiries here.</p>
        )}
      </CardContent>
    </Card>
  );
}
