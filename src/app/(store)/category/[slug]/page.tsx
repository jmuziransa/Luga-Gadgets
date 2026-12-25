import { notFound } from "next/navigation";
import { slugifyCategory } from "@/app/catalog";
import { readPublicStore } from "@/app/data";
import Listing from "@/components/store/listing";

type Props = { params: Promise<{ slug: string }> };

async function find({ params }: Props) {
  const { slug } = await params;
  return (await readPublicStore()).categories.find((c) => slugifyCategory(c) === slug);
}

export async function generateMetadata(props: Props) {
  const name = await find(props);
  return name
    ? { title: name, description: `${name} at Luga Gadgets in Kampala.`, alternates: { canonical: `/category/${slugifyCategory(name)}` } }
    : {};
}

export default async function Page(props: Props) {
  const name = await find(props);
  if (!name) notFound();
  return <Listing page="shop" only={name} />;
}
