"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useStore } from "./context";
import ProductCard from "./product-card";
import { priced, stocked } from "./helpers";
import { useState } from "react";

// The product grid used by the home, shop and wishlist pages.
export default function Listing({ page, only }: { page: "home" | "shop" | "wishlist"; only?: string }) {
  const { products, categories, featured, category, filter, saved, money } = useStore();
  const [max, setMax] = useState(0);
  const [inStock, setInStock] = useState(false);
  const listing = products.filter(
    (p) =>
      (page !== "wishlist" || saved.includes(p.id)) &&
      (page !== "shop" || (only ? p.category === only : category === "All" || category === p.category)) &&
      (page !== "shop" || ((!max || priced(p) <= max) && (!inStock || stocked(p) > 0))),
  );
  const shown =
    page === "home" ? (featured.length ? featured : products) : listing;

  const Title = page === "home" ? "h2" : "h1";

  return (
    <main className="wrap listing">
      <div className="row">
        <Title>
          {page === "home"
            ? "Featured Gadgets"
            : page === "shop"
              ? (only ?? "Shop")
              : "Wishlist"}
        </Title>
        {page === "home" && (
          <Link href="/shop">
            View all <ArrowRight size={18} />
          </Link>
        )}
      </div>
      {page === "shop" && (
        <div className="shop-filters">
          <select aria-label="Maximum price" value={max} onChange={(e) => setMax(Number(e.target.value))}>
            <option value={0}>Any price</option>
            {[500_000, 1_500_000, 4_000_000].map((n) => <option key={n} value={n}>Up to {money(n)}</option>)}
          </select>
          <label><input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} /> In stock only</label>
        </div>
      )}
      {page === "shop" && !only && (
        <div className="filters">
          {["All", ...categories].map((c) => (
            <button
              key={c}
              className={category === c ? "selected" : ""}
              onClick={() => filter(c)}
            >
              {c}
            </button>
          ))}
        </div>
      )}
      <div className="grid">
        {shown.map((p, i) => (
          <ProductCard key={p.id} product={p} delay={(i % 4) * 0.05} />
        ))}
      </div>
      {!shown.length && page !== "home" && (
        <div className="empty">
          {page === "wishlist"
            ? "Your wishlist is empty."
            : "No products in this category."}
          <p>
            <Link href="/shop">Browse all gadgets →</Link>
          </p>
        </div>
      )}
      {!shown.length && page === "home" && (
        <div className="empty">
          No products available yet.
          <p>
            <Link href="/shop">Browse the shop →</Link>
          </p>
        </div>
      )}
    </main>
  );
}
