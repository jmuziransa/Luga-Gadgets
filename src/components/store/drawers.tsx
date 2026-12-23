"use client";
import { useEffect } from "react";
import Link from "next/link";
import {
  X,
} from "lucide-react";
import { policies } from "@/app/catalog";
import { useStore } from "./context";
import { navigation, path, priced } from "./helpers";
import ProductDetail from "./product-detail";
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
          <div className="menu" onClick={(e) => (e.target as HTMLElement).closest("a") && show("")}>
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
          item && <ProductDetail key={item.id} item={item} initial={choice} />
        )}
      </aside>
    </div>
  );
}
