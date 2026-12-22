"use client";
import { useState, useTransition } from "react";
import { ShoppingBag, Trash2 } from "lucide-react";
import { deleteLead, setLeadStatus } from "@/app/admin/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { timeAgo } from "@/lib/time";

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
        {shown.length ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Items</TableHead>
                <TableHead>Total</TableHead>
                <TableHead className="hidden sm:table-cell">Via</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden md:table-cell">When</TableHead>
                <TableHead className="w-10" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {shown.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="max-w-[380px]">
                    <span className="line-clamp-2 whitespace-pre-line text-[13px] font-medium">
                      {row.items}
                    </span>
                  </TableCell>
                  <TableCell>
                    <b className="whitespace-nowrap text-[13px] font-bold">
                      {row.total}
                    </b>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <Badge variant={row.kind === "email" ? "violet" : "success"}>
                      {row.kind === "email" ? "Email" : "WhatsApp"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Select
                      value={row.status}
                      onValueChange={(status) =>
                        start(() => {
                          void setLeadStatus(row.id, status);
                        })
                      }
                    >
                      <SelectTrigger className="w-[108px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="new">New</SelectItem>
                        <SelectItem value="contacted">Contacted</SelectItem>
                        <SelectItem value="won">Won</SelectItem>
                        <SelectItem value="lost">Lost</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <span className="text-[12px] font-semibold text-muted">
                      {timeAgo(row.createdAt)}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Delete lead"
                      disabled={pending}
                      onClick={() => {
                        if (confirm("Delete this lead?"))
                          start(() => {
                            void deleteLead(row.id);
                          });
                      }}
                    >
                      <Trash2 className="size-4 text-bad" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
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
