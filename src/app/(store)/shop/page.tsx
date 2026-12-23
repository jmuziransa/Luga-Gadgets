import Listing from "@/components/store/listing";

export const metadata = {"title": "Shop phones, laptops and audio", "alternates": {"canonical": "/shop"}, "description": "Browse phones, PCs, audio and accessories with prices in UGX."};

export default function Page() {
  return <Listing page="shop" />;
}
