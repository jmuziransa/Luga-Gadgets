import { notFound } from "next/navigation";
import { salePrice } from "@/app/catalog";
import { readPublicStore } from "@/app/data";
import ProductDetail from "@/components/store/product-detail";
import { siteUrl } from "@/lib/site";

type Props = { params: Promise<{ id: string }> };

async function find({ params }: Props) {
  const id = decodeURIComponent((await params).id);
  return (await readPublicStore()).products.find((p) => p.id === id && !p.hidden);
}

export async function generateMetadata(props: Props) {
  const p = await find(props);
  if (!p) return {};
  const description = p.detail.slice(0, 155);
  return {
    title: p.name,
    description,
    alternates: { canonical: `/product/${encodeURIComponent(p.id)}` },
    openGraph: { title: p.name, description, images: [{ url: `/og/${encodeURIComponent(p.id)}`, width: 1200, height: 630 }] },
  };
}

export default async function Page(props: Props) {
  const p = await find(props);
  if (!p) notFound();
  const prices = p.variants.map((v) => salePrice(p, v.ugx));
  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.detail,
    image: new URL(p.image, await siteUrl()).href,
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "UGX",
      lowPrice: Math.min(...prices),
      highPrice: Math.max(...prices),
      offerCount: prices.length,
      availability: `https://schema.org/${p.variants.some((v) => v.stock > 0) ? "InStock" : "OutOfStock"}`,
    },
  };
  return (
    <main className="document product-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
      <ProductDetail item={p} full />
    </main>
  );
}
