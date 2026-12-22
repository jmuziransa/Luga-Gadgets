"use client";
import CartBody from "./cart-body";

export default function CartPage() {
  return (
    <main className="document">
      <h1>Shopping Bag</h1>
      <CartBody />
      <button className="primary disabled" disabled>
        Checkout — Coming soon
      </button>
    </main>
  );
}
