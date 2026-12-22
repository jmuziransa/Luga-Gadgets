import { notFound } from "next/navigation";
import { authorized, readStore } from "@/app/data";
import { slugifyCategory } from "@/app/catalog";
import CategoryProducts from "@/components/admin/category-products";

export const dynamic = "force-dynamic";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  if (!(await authorized())) return null;
  const { slug } = await params;
  const store = await readStore();
  const category = store.categories.find(
    (c) => slugifyCategory(c) === decodeURIComponent(slug),
  );
  if (!category) notFound();
  const products = store.products.filter((p) => p.category === category);
  return <CategoryProducts category={category} products={products} />;
}
