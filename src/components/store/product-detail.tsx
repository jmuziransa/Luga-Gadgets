"use client";
import { createEnquiry } from "@/lib/actions";
import { useState } from "react";
import { ArrowRight, Heart, Truck } from "lucide-react";
import { salePrice, warrantyFor, type Product } from "@/app/catalog";
import { useStore } from "./context";
import { keyOf , responsive } from "./helpers";

// Shared by the slide-over drawer and each product's own page.
export default function ProductDetail({ item, initial, full }: { item: Product; initial?: Product["variants"][number]; full?: boolean }) {
  const { bag, add, money, store } = useStore();
  const warranty = warrantyFor(store, item);
  const [choice, pick] = useState(initial ?? item.variants.find((v) => v.stock > 0) ?? item.variants[0]);
  const [soldOut, setSoldOut] = useState("");
  const label = (v: Product["variants"][number]) => [v.colour, v.size].filter(Boolean).join(", ");
  const Title = full ? "h1" : "h2";
  // Keep the shopper's other choice, even if that combination is sold out.
  type Variant = Product["variants"][number];
  const choose = (picked: (v: Variant) => boolean, kept: (v: Variant) => boolean) => {
    const options = item.variants.filter(picked);
    const wanted = options.find(kept);
    const next = wanted?.stock ? wanted : (options.find((v) => v.stock > 0) ?? wanted ?? options[0]);
    setSoldOut(wanted && !wanted.stock && next.stock ? label(wanted) : "");
    pick(next);
  };
  return (
    <>
              <div className="photo">
                <img {...responsive(item.image, "(max-width: 900px) 100vw, 520px")} alt={item.name} src={item.image} />
              </div>
              <div className="row">
                <Title>{item.name}</Title>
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
                      onClick={() => choose((x) => x.colour === c, (x) => x.size === choice.size)}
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
                      onClick={() => choose((x) => x.size === s, (x) => x.colour === choice.colour)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
              {soldOut && <p className="stock-note" role="status">{soldOut} is sold out, so we switched to {label(choice)}.</p>}
              {(soldOut || !choice.stock) && <NotifyMe key={soldOut || label(choice)} what={`${item.name} ${soldOut || label(choice)}`} />}
              <p className={choice.stock ? "stock ok" : "stock out"}>
                {choice.stock
                  ? choice.stock - (bag[keyOf(item, choice)] || 0) + " available"
                  : "Out of stock"}
              </p>
              <p className="price">
                {!!item.discount && <><s>{money(choice.ugx)}</s>{" "}</>}
                {money(salePrice(item, choice.ugx))}
                {!!item.discount && <span className="deal">{item.discount}% OFF</span>}
              </p>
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
                    ? "All stock in cart"
                    : "Add to Cart"}
              </button>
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
              {warranty > 0 && (
                <a className="blue" href="/warranty">{warranty}-month warranty</a>
              )}
              <a className="delivery-link" href="/contact">
                <Truck size={17} /> Delivery &amp; pickup information{" "}
                <ArrowRight size={15} />
              </a>
              {!full && (
                <a className="blue" href={`/product/${encodeURIComponent(item.id)}`}>View full page</a>
              )}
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

function NotifyMe({ what }: { what: string }) {
  const [state, setState] = useState("");
  async function send(data: FormData) {
    data.set("name", "Back-in-stock request");
    data.set("message", `Tell me when this is back: ${what}`);
    setState((await createEnquiry(data)) === true ? "done" : "error");
  }
  if (state === "done") return <p role="status">Thanks, we will contact you when it is back.</p>;
  return (
    <form className="notify" action={send}>
      <input name="contact" required maxLength={80} placeholder="Your phone or email" aria-label="Your phone or email" />
      <button className="primary">Tell me when back</button>
      {state === "error" && <p role="status">That did not send. Please try again later.</p>}
    </form>
  );
}
