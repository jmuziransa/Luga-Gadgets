"use client";
import { useState, useTransition } from "react";
import { Mail, Trash2 } from "lucide-react";
import { deleteEnquiry, setEnquiryStatus } from "@/app/admin/actions";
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
        {shown.length ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead className="hidden md:table-cell">Contact</TableHead>
                <TableHead className="hidden lg:table-cell">Message</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden sm:table-cell">When</TableHead>
                <TableHead className="w-10" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {shown.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.status === "new" ? "unread" : undefined}
                >
                  <TableCell>
                    <b className="font-bold">{row.name}</b>
                    <p className="mt-0.5 max-w-[240px] truncate text-[12px] text-muted md:hidden">
                      {row.contact}
                    </p>
                    <p className="mt-0.5 max-w-[280px] truncate text-[12px] text-muted lg:hidden">
                      {row.message}
                    </p>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <span className="text-[13px]">{row.contact}</span>
                  </TableCell>
                  <TableCell className="hidden max-w-[320px] lg:table-cell">
                    <span className="line-clamp-2 text-[13px] text-muted">
                      {row.message}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Select
                      value={row.status}
                      onValueChange={(status) =>
                        start(() => {
                          void setEnquiryStatus(row.id, status);
                        })
                      }
                    >
                      <SelectTrigger className="w-[92px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="new">New</SelectItem>
                        <SelectItem value="read">Read</SelectItem>
                        <SelectItem value="replied">Replied</SelectItem>
                      </SelectContent>
                    </Select>
                    {row.status === "new" && (
                      <Badge variant={statusVariant[row.status]} className="mt-1.5">
                        Unread
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <span className="text-[12px] font-semibold text-muted">
                      {timeAgo(row.createdAt)}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Delete enquiry"
                      disabled={pending}
                      onClick={() => {
                        if (confirm("Delete this enquiry?"))
                          start(() => {
                            void deleteEnquiry(row.id);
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
              <Mail className="size-5" />
            </span>
            <p className="text-[13px] font-semibold text-muted">
              {rows.length
                ? "No enquiries in this view."
                : "No enquiries yet — messages from the contact form appear here."}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
