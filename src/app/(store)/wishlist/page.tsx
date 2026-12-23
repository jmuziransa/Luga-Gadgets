import Listing from "@/components/store/listing";

export const metadata = {"title": "Wishlist", "alternates": {"canonical": "/wishlist"}, "robots": {"index": false}};

export default function Page() {
  return <Listing page="wishlist" />;
}
