"use client";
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
import RecordList from "./record-list";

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

const explain: Record<string, string> = {
  publish: "A change to the store was saved and published to the website.",
  signin: "Someone signed in to the admin with the admin password.",
  password: "The admin password was changed.",
  lead: "A shopper clicked an order link. Newer entries also list the items.",
  enquiry: "A shopper sent the contact form. See Enquiries for the message.",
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
          <RecordList
            items={rows.map((row) => {
              const meta = types[row.type] ?? { label: "Event", icon: ActivityIcon, className: "bg-line text-muted" };
              const Icon = meta.icon;
              const [title, ...rest] = row.detail.split("\n");
              return {
                id: row.id,
                createdAt: row.createdAt,
                title,
                lines: [meta.label],
                icon: <span className={`flex size-9 shrink-0 items-center justify-center rounded-full ${meta.className}`}><Icon className="size-4" /></span>,
                detail: <p>{rest.join("\n") || explain[row.type] || "No further details were recorded."}</p>,
              };
            })}
          />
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
