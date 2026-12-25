"use client";
import CartBody from "./cart-body";

export default function CartPage() {
  return (
    <main className="document">
      <h1>Cart</h1>
      <CartBody />
      <button className="primary disabled" disabled>
        Checkout — Coming soon
      </button>
    </main>
  );
}
