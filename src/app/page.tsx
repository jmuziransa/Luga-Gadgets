import { readStore } from "./data";
import Shop from "./shop";
export const dynamic = "force-dynamic";
export default async function Page() {
  return <Shop store={await readStore()} page="home" />;
}
