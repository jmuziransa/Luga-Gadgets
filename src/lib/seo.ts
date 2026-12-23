import { policies } from "@/app/catalog";
import { readStore } from "@/app/data";

export async function policyMetadata(key: string) {
  const store = await readStore();
  return {
    title: store.policyTitles?.[key] || policies[key],
    description: store.policies[key].slice(0, 155),
    alternates: { canonical: `/${key}` },
  };
}
