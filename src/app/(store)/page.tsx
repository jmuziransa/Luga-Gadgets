import Hero from "@/components/store/hero";
import Listing from "@/components/store/listing";
import { readStore } from "@/app/data";
import { siteUrl } from "@/lib/site";

export const metadata = { alternates: { canonical: "/" } };

export default async function Page() {
  const store = await readStore();
  const base = await siteUrl();
  const business = {
    "@context": "https://schema.org",
    "@type": "ElectronicsStore",
    name: "Luga Gadgets",
    url: base,
    image: `${base}/og.jpg`,
    email: store.email || undefined,
    telephone: `+${store.callPhone || store.phone}`,
    address: { "@type": "PostalAddress", addressLocality: "Kampala", addressCountry: "UG" },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(business).replace(/</g, "\\u003c") }} />
      <Hero />
      <Listing page="home" />
    </>
  );
}
