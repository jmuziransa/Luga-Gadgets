"use client";
import { Heart, Plus } from "lucide-react";
import type { Product } from "@/app/catalog";
import { useStore } from "./context";
import { keyOf, priced, stocked } from "./helpers";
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
      <button className="photo" onClick={() => open(product)}>
        <img src={product.image} alt={product.name} loading="lazy" decoding="async" />
      </button>
      <small>
        {product.category} ·{" "}
        {stocked(product) ? stocked(product) + " in stock" : "Sold out"}
      </small>
      <h3>
        <button onClick={() => open(product)}>{product.name}</button>
      </h3>
      <div className="row">
        <b>{money(priced(product))}</b>
        <button
          className="add"
          aria-label="Add to bag"
          aria-disabled={!stocked(product)}
          disabled={!stocked(product)}
          onClick={() => {
            const v = product.variants.find((x) => x.stock > 0);
            if (v) add(keyOf(product, v), v.stock);
          }}
        >
          <Plus />
        </button>
      </div>
    </article>
  );
}
