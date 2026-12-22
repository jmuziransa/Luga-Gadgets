import { authorized, readStore } from "../../data";
import StoreEditor from "@/components/admin/store-editor";

export const dynamic = "force-dynamic";

export default async function StorePage() {
  if (!(await authorized())) return null;
  return (
    <div className="dashboard">
      <StoreEditor store={await readStore()} />
    </div>
  );
}
