import { readStore } from "@/app/data";
import { count, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { enquiries } from "@/db/schema";
import { authorized } from "../data";
import DashboardShell from "@/components/admin/shell";
import SignIn from "@/components/admin/sign-in";

export const metadata = {
  title: "Admin — Luga Gadgets",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!(await authorized())) return <SignIn />;
  let newEnquiries = 0;
  try {
    const db = await getDb();
    const [row] = await db
      .select({ value: count() })
      .from(enquiries)
      .where(eq(enquiries.status, "new"));
    newEnquiries = row?.value ?? 0;
  } catch {
    // The bell badge is optional; leave it at zero if the DB is unavailable.
  }
  return (
    <DashboardShell products={(await readStore()).products.map(({ id, name }) => ({ id, name }))} newEnquiries={newEnquiries}>
      {children}
    </DashboardShell>
  );
}
