"use client";
import { Heart, Plus } from "lucide-react";
import Link from "next/link";
import type { Product } from "@/app/catalog";
import { useStore } from "./context";
import { keyOf, listed, priced, stocked, responsive } from "./helpers";
import { useReveal } from "./use-reveal";

export default function ProductCard({
  product,
  delay = 0,
}: {
  product: Product;
  delay?: number;
}) {
  const { saved, save, money, open, add } = useStore();
  const reveal = useReveal<HTMLElement>(delay);
  const liked = saved.includes(product.id);
  function fav() {
    save(liked ? saved.filter((id) => id !== product.id) : [...saved, product.id]);
  }
  const href = `/product/${encodeURIComponent(product.id)}`;
  // A normal click opens the drawer; new-tab clicks and Google follow the link.
  function quickView(e: React.MouseEvent) {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    open(product);
  }
  return (
    <article ref={reveal}>
      <button
        className="favorite"
        aria-label={liked ? "Remove from wishlist" : "Save to wishlist"}
        onClick={fav}
      >
        <Heart
          size={21}
          color={liked ? "#0767eb" : "currentColor"}
          fill={liked ? "#0767eb" : "none"}
        />
      </button>
      {!!product.discount && <span className="deal">{product.discount}% OFF</span>}
      <Link className="photo" href={href} onClick={quickView}>
        <img {...responsive(product.image, "(max-width: 760px) 50vw, 300px")} src={product.image} alt={product.name} loading="lazy" decoding="async" />
      </Link>
      <small>
        {product.category} ·{" "}
        {stocked(product) ? stocked(product) + " in stock" : "Sold out"}
      </small>
      <h3>
        <Link href={href} onClick={quickView}>{product.name}</Link>
      </h3>
      <div className="row">
        <span className="prices">
          {!!product.discount && <s>{money(listed(product))}</s>}
          <b>{money(priced(product))}</b>
        </span>
        <button
          className="add"
          aria-label={`Add ${product.name} to cart`}
          aria-disabled={!stocked(product)}
          disabled={!stocked(product)}
          onClick={() => {
            const v = product.variants.find((x) => x.stock > 0);
            // Products with options open first, so the shopper chooses.
            if (product.variants.length > 1) open(product);
            else if (v) add(keyOf(product, v), v.stock);
          }}
        >
          <Plus />
        </button>
      </div>
    </article>
  );
}
