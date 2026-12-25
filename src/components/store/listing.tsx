"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useStore } from "./context";
import ProductCard from "./product-card";

// The product grid used by the home, shop and wishlist pages.
export default function Listing({ page }: { page: "home" | "shop" | "wishlist" }) {
  const { products, categories, featured, category, filter, saved } = useStore();
  const listing = products.filter(
    (p) =>
      (page !== "wishlist" || saved.includes(p.id)) &&
      (page !== "shop" || category === "All" || category === p.category),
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
              ? "Shop"
              : "Wishlist"}
        </Title>
        {page === "home" && (
          <Link href="/shop">
            View all <ArrowRight size={18} />
          </Link>
        )}
      </div>
      {page === "shop" && (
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
