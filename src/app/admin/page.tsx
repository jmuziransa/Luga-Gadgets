import { authorized, readStore } from "../data";
import Editor from "./editor";
export const metadata = { robots: { index: false, follow: false } };
export default async function Admin() {
  return <Editor store={(await authorized()) ? await readStore() : null} />;
}
