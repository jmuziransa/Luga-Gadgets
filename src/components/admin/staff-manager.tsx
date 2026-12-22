"use client";
import { useState, useTransition } from "react";
import { motion } from "motion/react";
import { Trash2, UserPlus, Users } from "lucide-react";
import { deleteStaff, saveStaff, toggleStaff } from "@/app/admin/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export type StaffRow = {
  id: number;
  name: string;
  role: string;
  phone: string;
  email: string;
  active: boolean;
};

export default function StaffManager({ rows }: { rows: StaffRow[] }) {
  const [message, notify] = useState("");
  const [pending, start] = useTransition();

  function add(form: HTMLFormElement) {
    const data = new FormData(form);
    start(async () => {
      const result = await saveStaff({
        name: String(data.get("name") || ""),
        role: String(data.get("role") || ""),
        phone: String(data.get("phone") || ""),
        email: String(data.get("email") || ""),
        active: true,
      });
      notify(result);
      if (result === `Saved ${String(data.get("name"))}.`) form.reset();
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle>Add a staff member</CardTitle>
          <CardDescription>
            Keep your team directory here — who works on the store and how to
            reach them.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
            onSubmit={(e) => {
              e.preventDefault();
              add(e.currentTarget);
            }}
          >
            <Label>
              Name
              <Input name="name" required maxLength={60} placeholder="Jane Doe" />
            </Label>
            <Label>
              Role
              <Input name="role" required maxLength={40} placeholder="Sales" />
            </Label>
            <Label>
              Phone
              <Input name="phone" maxLength={40} placeholder="077…" />
            </Label>
            <Label>
              Email
              <Input name="email" type="email" maxLength={80} placeholder="jane@example.com" />
            </Label>
            <div className="flex items-end sm:col-span-2 lg:col-span-4">
              <Button type="submit" disabled={pending}>
                <UserPlus className="size-4" /> Add staff
              </Button>
              {message && (
                <span role="status" className="ml-3 text-[13px] font-semibold text-muted">
                  {message}
                </span>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Team</CardTitle>
          <CardDescription>
            {rows.length} member{rows.length === 1 ? "" : "s"} on the directory
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          {rows.length ? (
            rows.map((row, i) => (
              <motion.div
                key={row.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.04 }}
                className="flex flex-wrap items-center gap-3 rounded-xl border border-line px-4 py-3"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand/10 text-[13px] font-bold text-brand">
                  {row.name
                    .split(" ")
                    .map((w) => w[0])
                    .slice(0, 2)
                    .join("")
                    .toUpperCase()}
                </span>
                <span className="min-w-32 flex-1">
                  <b className="block text-[14px] font-bold text-ink">
                    {row.name}
                  </b>
                  <span className="text-[12px] font-semibold text-muted">
                    {row.role}
                  </span>
                </span>
                {(row.phone || row.email) && (
                  <span className="hidden min-w-40 flex-1 text-[12px] font-medium text-muted sm:block">
                    {[row.phone, row.email].filter(Boolean).join(" · ")}
                  </span>
                )}
                <Badge variant={row.active ? "success" : "neutral"}>
                  {row.active ? "Active" : "Away"}
                </Badge>
                <Switch
                  aria-label={row.active ? "Deactivate" : "Activate"}
                  checked={row.active}
                  onCheckedChange={(active) =>
                    start(() => {
                      void toggleStaff(row.id, active);
                    })
                  }
                />
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Remove staff member"
                  disabled={pending}
                  onClick={() => {
                    if (confirm(`Remove ${row.name}?`))
                      start(() => {
                        void deleteStaff(row.id);
                      });
                  }}
                >
                  <Trash2 className="size-4 text-bad" />
                </Button>
              </motion.div>
            ))
          ) : (
            <div className="flex flex-col items-center gap-2 py-14 text-center">
              <span className="flex size-11 items-center justify-center rounded-full bg-canvas text-muted">
                <Users className="size-5" />
              </span>
              <p className="text-[13px] font-semibold text-muted">
                No staff yet — add your first team member above.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
