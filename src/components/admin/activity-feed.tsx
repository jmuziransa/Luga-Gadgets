"use client";
import { motion } from "motion/react";
import {
  Activity as ActivityIcon,
  KeyRound,
  LogIn,
  Mail,
  ShoppingBag,
  Store,
  Users,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { timeAgo } from "@/lib/time";

export type ActivityRow = {
  id: number;
  type: string;
  detail: string;
  createdAt: string;
};

const types: Record<
  string,
  { label: string; icon: typeof Mail; className: string }
> = {
  publish: {
    label: "Publish",
    icon: Store,
    className: "bg-violet/10 text-violet",
  },
  signin: { label: "Sign in", icon: LogIn, className: "bg-line text-muted" },
  enquiry: { label: "Enquiry", icon: Mail, className: "bg-brand/10 text-brand" },
  lead: { label: "Lead", icon: ShoppingBag, className: "bg-teal/10 text-teal" },
  password: {
    label: "Security",
    icon: KeyRound,
    className: "bg-magenta/10 text-magenta",
  },
  staff: { label: "Staff", icon: Users, className: "bg-good/10 text-good" },
};

export default function ActivityFeed({ rows }: { rows: ActivityRow[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Website activity</CardTitle>
        <CardDescription>
          Publishes, sign-ins, enquiries, leads and account changes
        </CardDescription>
      </CardHeader>
      <CardContent>
        {rows.length ? (
          <ol className="relative ml-4 flex flex-col gap-5 border-l border-line pl-6">
            {rows.map((row, i) => {
              const meta = types[row.type] ?? {
                label: "Event",
                icon: ActivityIcon,
                className: "bg-line text-muted",
              };
              const Icon = meta.icon;
              return (
                <motion.li
                  key={row.id}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: Math.min(i * 0.04, 0.5) }}
                  className="relative"
                >
                  <span
                    className={`absolute -left-[37px] top-0.5 flex size-7 items-center justify-center rounded-full ${meta.className}`}
                  >
                    <Icon className="size-3.5" />
                  </span>
                  <p className="text-[13.5px] font-semibold text-ink">
                    {row.detail}
                  </p>
                  <p className="mt-0.5 text-[11.5px] font-semibold text-muted">
                    {meta.label} · {timeAgo(row.createdAt)}
                  </p>
                </motion.li>
              );
            })}
          </ol>
        ) : (
          <div className="flex flex-col items-center gap-2 py-14 text-center">
            <span className="flex size-11 items-center justify-center rounded-full bg-canvas text-muted">
              <ActivityIcon className="size-5" />
            </span>
            <p className="text-[13px] font-semibold text-muted">
              No activity yet — publishes, sign-ins and enquiries appear here.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
