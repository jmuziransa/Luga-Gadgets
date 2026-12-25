import { notFound } from "next/navigation";
import { authorized, readStore } from "@/app/data";
import type { Product } from "@/app/catalog";
import ProductEditor from "@/components/admin/product-editor";

export const dynamic = "force-dynamic";

export default async function ProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ category?: string }>;
}) {
  if (!(await authorized())) return null;
  const { id } = await params;
  const query = await searchParams;
  const store = await readStore();
  let product: Product | undefined;
  let isNew = false;

  if (id === "new") {
    isNew = true;
    const requested =
      typeof query.category === "string" ? query.category : "";
    const category = store.categories.includes(requested)
      ? requested
      : store.categories[0];
    product = {
      id: crypto.randomUUID(),
      name: "",
      category,
      detail: "",
      specs: "",
      image: "",
      featured: false,
      hidden: false,
      variants: [{ colour: "", size: "", ugx: 0, stock: 0 }],
    };
  } else {
    product = store.products.find((p) => p.id === decodeURIComponent(id));
    if (!product) notFound();
  }

  return (
    <ProductEditor
      phoneCategories={store.phoneCategories}
      product={product}
      categories={store.categories}
      isNew={isNew}
    />
  );
}
