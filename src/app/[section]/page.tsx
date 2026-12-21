import { notFound } from "next/navigation";
import { readStore } from "../data";
import { policies } from "../catalog";
import Shop from "../shop";
export default async function Page({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  if (
    ![
      "shop",
      "about",
      "contact",
      "cart",
      "wishlist",
      ...Object.keys(policies),
    ].includes(section)
  )
    notFound();
  return <Shop store={await readStore()} page={section} />;
}
