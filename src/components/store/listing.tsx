"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useStore } from "./context";
import ProductCard from "./product-card";
import { priced, stocked } from "./helpers";
import { useState } from "react";

// The product grid used by the home, shop and wishlist pages.
export default function Listing({ page, only }: { page: "home" | "shop" | "wishlist"; only?: string }) {
  const { products, categories, featured, category, filter, saved, money, currency, store } = useStore();
  const [price, setPrice] = useState("any"); // any | high | low | custom | a maximum
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  // Typed amounts are in whichever currency the shopper is viewing.
  const toUgx = (v: string) => Number(v) * (currency === "USD" ? store.rate || 3700 : 1);
  const a = toUgx(from), b = toUgx(to);
  const [min, max] = price !== "custom" ? [0, Number(price) || 0] : a && b && a > b ? [b, a] : [a, b];
  const [inStock, setInStock] = useState(false);
  const listing = products.filter(
    (p) =>
      (page !== "wishlist" || saved.includes(p.id)) &&
      (page !== "shop" || (only ? p.category === only : category === "All" || category === p.category)) &&
      (page !== "shop" || ((!min || priced(p) >= min) && (!max || priced(p) <= max) && (!inStock || stocked(p) > 0))),
  );
  if (page === "shop" && (price === "high" || price === "low"))
    listing.sort((x, y) => (priced(x) - priced(y)) * (price === "low" ? 1 : -1));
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
      {page === "shop" && (
        <div className="shop-filters">
          <select aria-label="Price" value={price} onChange={(e) => setPrice(e.target.value)}>
            <option value="any">Any price</option>
            <option value="high">Price: high to low</option>
            <option value="low">Price: low to high</option>
            {[500_000, 1_500_000, 4_000_000].map((n) => <option key={n} value={n}>Up to {money(n)}</option>)}
            <option value="custom">Choose my price range</option>
          </select>
          {price === "custom" && (
            <div className="range">
              <input aria-label="Lowest price" placeholder={`From (${currency})`} inputMode="numeric" maxLength={13} value={from} onChange={(e) => setFrom(e.target.value.replace(/\D/g, ""))} />
              <input aria-label="Highest price" placeholder={`To (${currency})`} inputMode="numeric" maxLength={13} value={to} onChange={(e) => setTo(e.target.value.replace(/\D/g, ""))} />
            </div>
          )}
          <label><input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} /> In stock only</label>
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
            : "No products match your choices."}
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
