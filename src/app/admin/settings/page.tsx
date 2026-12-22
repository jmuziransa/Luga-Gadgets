import { authorized, readStore } from "../../data";
import SettingsForm from "@/components/admin/settings-form";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  if (!(await authorized())) return null;
  const store = await readStore();
  return <SettingsForm phone={store.phone} email={store.email} />;
}
