import CartPage from "@/components/store/cart-page";

export const metadata = {"title": "Shopping bag", "alternates": {"canonical": "/cart"}, "robots": {"index": false}};

export default function Page() {
  return <CartPage />;
}
