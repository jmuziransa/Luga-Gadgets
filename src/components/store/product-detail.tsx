"use client";
import { useState } from "react";
import { ArrowRight, Heart, Truck } from "lucide-react";
import type { Product } from "@/app/catalog";
import { useStore } from "./context";
import { keyOf } from "./helpers";

// Shared by the slide-over drawer and each product's own page.
export default function ProductDetail({ item, initial }: { item: Product; initial?: Product["variants"][number] }) {
  const { bag, add, money } = useStore();
  const [choice, pick] = useState(initial ?? item.variants.find((v) => v.stock > 0) ?? item.variants[0]);
  return (
    <>
              <div className="photo">
                <img alt={item.name} src={item.image} />
              </div>
              <div className="row">
                <h2>{item.name}</h2>
                <FavoriteButton item={item} />
              </div>
              <p>{item.detail}</p>
              {[...new Set(item.variants.map((v) => v.colour))].filter(
                Boolean,
              ).length > 0 && (
                <div className="variants">
                  {[...new Set(item.variants.map((v) => v.colour))].map((c) => (
                    <button
                      key={c}
                      className={choice.colour === c ? "selected" : ""}
                      aria-pressed={choice.colour === c}
                      onClick={() => {
                        const candidates = item.variants.filter(
                          (v) => v.colour === c,
                        );
                        const match =
                          candidates.find(
                            (v) => v.stock > 0 && v.size === choice.size,
                          ) ||
                          candidates.find((v) => v.stock > 0) ||
                          candidates.find((v) => v.size === choice.size) ||
                          candidates[0];
                        if (match) pick(match);
                      }}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              )}
              {[...new Set(item.variants.map((v) => v.size))].filter(
                Boolean,
              ).length > 0 && (
                <div className="variants">
                  {[...new Set(item.variants.map((v) => v.size))].map((s) => (
                    <button
                      key={s}
                      className={choice.size === s ? "selected" : ""}
                      aria-pressed={choice.size === s}
                      onClick={() => {
                        const candidates = item.variants.filter(
                          (v) => v.size === s,
                        );
                        const match =
                          candidates.find(
                            (v) => v.stock > 0 && v.colour === choice.colour,
                          ) ||
                          candidates.find((v) => v.stock > 0) ||
                          candidates.find((v) => v.colour === choice.colour) ||
                          candidates[0];
                        if (match) pick(match);
                      }}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
              <p className={choice.stock ? "stock ok" : "stock out"}>
                {choice.stock
                  ? choice.stock - (bag[keyOf(item, choice)] || 0) + " available"
                  : "Out of stock"}
              </p>
              {item.specs.trim() && (
                <dl className="specs">
                  {item.specs
                    .split("\n")
                    .map((line) => line.trim())
                    .filter(Boolean)
                    .map((line, index) => {
                      const i = line.indexOf(":");
                      if (i <= 0)
                        return (
                          <div key={`${line}-${index}`}>
                            <dt>Details</dt>
                            <dd>{line}</dd>
                          </div>
                        );
                      return (
                        <div key={`${line}-${index}`}>
                          <dt>{line.slice(0, i)}</dt>
                          <dd>{line.slice(i + 1).trim()}</dd>
                        </div>
                      );
                    })}
                </dl>
              )}
              {item.category === "Phones" && (
                <a className="blue" href="/warranty">
                  6-month phone warranty
                </a>
              )}
              <a className="delivery-link" href="/contact">
                <Truck size={17} /> Delivery &amp; pickup information{" "}
                <ArrowRight size={15} />
              </a>
              <h3>{money(choice.ugx)}</h3>
              <button
                className="primary"
                disabled={
                  !choice.stock || bag[keyOf(item, choice)] >= choice.stock
                }
                onClick={() => add(keyOf(item, choice), choice.stock)}
              >
                {!choice.stock
                  ? "Out of stock"
                  : bag[keyOf(item, choice)] >= choice.stock
                    ? "All stock in bag"
                    : "Add to Bag"}
              </button>
</>
  );
}

function FavoriteButton({ item }: { item: Product }) {
  const { saved, save } = useStore();
  const liked = saved.includes(item.id);
  return (
    <button
      className="favorite"
      aria-label={liked ? "Remove from wishlist" : "Save to wishlist"}
      onClick={() =>
        save(liked ? saved.filter((id) => id !== item.id) : [...saved, item.id])
      }
    >
      <Heart
        size={21}
        color={liked ? "#0767eb" : "currentColor"}
        fill={liked ? "#0767eb" : "none"}
      />
    </button>
  );
}
