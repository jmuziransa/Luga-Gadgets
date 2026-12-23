"use client";
import { useEffect } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Heart,
  Truck,
  X,
} from "lucide-react";
import { policies } from "@/app/catalog";
import { useStore } from "./context";
import { navigation, path, keyOf, priced } from "./helpers";
import CartBody from "./cart-body";

// The slide-over drawers: shopping bag, mobile menu, search and product
// details, all sharing one overlay.
export default function Drawers() {
  const {
    store,
    products,
    panel,
    show,
    query,
    search,
    count,
    item,
    choice,
    pick,
    bag,
    add,
    money,
    open,
  } = useStore();

  useEffect(() => {
    function close(e: KeyboardEvent) {
      if (e.key === "Escape") show("");
    }
    document.body.style.overflow = panel ? "hidden" : "";
    window.addEventListener("keydown", close);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", close);
    };
  }, [panel, show]);

  if (!panel) return null;

  return (
    <div className="overlay" onClick={() => show("")}>
      <aside
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="row">
          <h2>
            {panel === "menu"
              ? "Menu"
              : panel === "search"
                ? "Search"
                : panel === "bag"
                  ? "Shopping Bag"
                  : "Product details"}
          </h2>
          <button aria-label="Close" onClick={() => show("")}>
            <X />
          </button>
        </div>
        {panel === "bag" ? (
          <>
            <CartBody />
            <button className="primary disabled" disabled>
              Checkout — Coming soon
            </button>
          </>
        ) : panel === "menu" ? (
          <div className="menu">
            {Object.entries(navigation).map(([k, v]) => (
              <Link key={k} href={path(k)}>
                {v}
              </Link>
            ))}
            <Link href="/cart">Cart ({count})</Link>
            <Link href="/wishlist">Wishlist</Link>
            <b>Policies</b>
            {Object.entries(policies).map(([k, v]) => (
              <Link key={k} href={path(k)}>
                {store.policyTitles?.[k] || v}
              </Link>
            ))}
          </div>
        ) : panel === "search" ? (
          <>
            <input
              autoFocus
              type="search"
              placeholder="Search gadgets…"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            {products.filter((p) =>
              (p.name + " " + p.category)
                .toLowerCase()
                .includes(query.trim().toLowerCase()),
            ).length ? (
              products
                .filter((p) =>
                  (p.name + " " + p.category)
                    .toLowerCase()
                    .includes(query.trim().toLowerCase()),
                )
                .map((p) => (
                  <button
                    className="line"
                    key={p.id}
                    onClick={() => open(p)}
                  >
                    <img src={p.image} alt="" />
                    <div>
                      {p.name}
                      <p>{money(priced(p))}</p>
                    </div>
                  </button>
                ))
            ) : (
              <p className="noresults">No gadgets found.</p>
            )}
          </>
        ) : (
          item &&
          choice && (
            <>
              <div className="photo">
                <img alt={item.name} src={item.image} />
              </div>
              <div className="row">
                <h2>{item.name}</h2>
                <FavoriteButton />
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
          )
        )}
      </aside>
    </div>
  );
}

function FavoriteButton() {
  const { item, saved, save } = useStore();
  if (!item) return null;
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
